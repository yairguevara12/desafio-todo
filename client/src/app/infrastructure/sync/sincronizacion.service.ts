import { Injectable, NgZone } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { BehaviorSubject, Observable, Subject, firstValueFrom } from 'rxjs';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';
import { ConectividadPort } from '../../domain/ports/conectividad.port';
import { TareaApiAdapter } from '../api/tarea-api.adapter';
import { SqliteService } from '../sqlite/sqlite.service';
import { LoggerPort } from '../../domain/ports/logger.port';

export type EstadoSincronizacionApp =
  | 'EN_LINEA'
  | 'SIN_CONEXION'
  | 'SINCRONIZANDO'
  | 'TODO_SINCRONIZADO'
  | 'PENDIENTES'
  | 'ERROR'
  | 'REAUTENTICACION_REQUERIDA';

export interface InfoSincronizacion {
  estado: EstadoSincronizacionApp;
  conectado: boolean;
  cambiosPendientes: number;
  mensajeError?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class SincronizacionService {
  private sincronizando = false;
  private estadoSubject = new BehaviorSubject<InfoSincronizacion>({
    estado: 'TODO_SINCRONIZADO',
    conectado: true,
    cambiosPendientes: 0,
  });
  private tareasActualizadasSubject = new Subject<void>();

  constructor(
    private tokenStorage: TokenStoragePort,
    private conectividad: ConectividadPort,
    private tareaApi: TareaApiAdapter,
    private sqliteService: SqliteService,
    private logger: LoggerPort,
    private zone: NgZone
  ) {
    this.inicializarEscuchadores();
  }

  obtenerEstadoObservable(): Observable<InfoSincronizacion> {
    return this.estadoSubject.asObservable();
  }

  obtenerNotificacionTareasObservable(): Observable<void> {
    return this.tareasActualizadasSubject.asObservable();
  }

  notificarCambioTareas(): void {
    this.zone.run(() => {
      this.tareasActualizadasSubject.next();
    });
  }

  async sincronizar(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    if (this.sincronizando) {
      this.logger.info('Sincronizacion ya en progreso: omitiendo llamada concurrente');
      return;
    }

    const conectado = await this.conectividad.estaConectado();
    if (!conectado) {
      this.actualizarEstado('SIN_CONEXION', false);
      return;
    }

    const tokenValido = await this.tokenStorage.esTokenValido();
    if (!tokenValido) {
      this.logger.warn('Sincronizacion pausada: JWT expirado o no existe');
      this.actualizarEstado('REAUTENTICACION_REQUERIDA', true);
      return;
    }

    const usuarioUuid = await this.tokenStorage.obtenerUsuarioUuid();
    if (!usuarioUuid) {
      return;
    }

    this.sincronizando = true;
    this.actualizarEstado('SINCRONIZANDO', true);

    try {
      const db = await this.sqliteService.obtenerConexion();
      if (!db) {
        return;
      }

      // 1. Leer cola de sincronizacion para el usuario activo
      const colaRes = await db.query(
        `SELECT * FROM cola_sincronizacion WHERE usuario_uuid = ? ORDER BY creado_en ASC;`,
        [usuarioUuid]
      );
      const operaciones = colaRes.values || [];
      this.logger.info(`Iniciando sincronizacion de ${operaciones.length} operaciones pendientes`);

      for (const op of operaciones) {
        let exitoOperacion = false;
        let payload: any = {};
        try {
          payload = JSON.parse(op.payload_json);
        } catch {
          payload = {};
        }

        try {
          if (op.operacion === 'CREAR') {
            await firstValueFrom(this.tareaApi.crear(payload));
            exitoOperacion = true;
          } else if (op.operacion === 'ACTUALIZAR') {
            await firstValueFrom(this.tareaApi.actualizar(op.tarea_uuid, payload));
            exitoOperacion = true;
          } else if (op.operacion === 'ELIMINAR') {
            await firstValueFrom(this.tareaApi.eliminar(op.tarea_uuid));
            exitoOperacion = true;
          }

          if (exitoOperacion) {
            if (op.operacion === 'ELIMINAR') {
              await db.run(`DELETE FROM tareas_locales WHERE uuid = ? AND usuario_uuid = ?;`, [
                op.tarea_uuid,
                usuarioUuid,
              ]);
            } else {
              await db.run(
                `UPDATE tareas_locales SET estado_sincronizacion = 'SINCRONIZADA' WHERE uuid = ? AND usuario_uuid = ?;`,
                [op.tarea_uuid, usuarioUuid]
              );
            }
            await db.run(`DELETE FROM cola_sincronizacion WHERE id = ?;`, [op.id]);
          }
        } catch (errorHttp: any) {
          const status = errorHttp?.status;
          this.logger.warn(`Error ejecutando operacion ${op.operacion} para tarea ${op.tarea_uuid}`, { status });

          if (status === 401) {
            this.actualizarEstado('REAUTENTICACION_REQUERIDA', true);
            return;
          } else if (status === 404 && op.operacion === 'ELIMINAR') {
            await db.run(`DELETE FROM tareas_locales WHERE uuid = ? AND usuario_uuid = ?;`, [
              op.tarea_uuid,
              usuarioUuid,
            ]);
            await db.run(`DELETE FROM cola_sincronizacion WHERE id = ?;`, [op.id]);
          } else if (status === 404 && op.operacion === 'ACTUALIZAR') {
            await db.run(
              `UPDATE cola_sincronizacion SET ultimo_error = '404 Not Found' WHERE id = ?;`,
              [op.id]
            );
            await db.run(
              `UPDATE tareas_locales SET estado_sincronizacion = 'ERROR' WHERE uuid = ? AND usuario_uuid = ?;`,
              [op.tarea_uuid, usuarioUuid]
            );
          } else if (status === 422) {
            await db.run(
              `UPDATE cola_sincronizacion SET ultimo_error = '422 Unprocessable' WHERE id = ?;`,
              [op.id]
            );
            await db.run(
              `UPDATE tareas_locales SET estado_sincronizacion = 'ERROR' WHERE uuid = ? AND usuario_uuid = ?;`,
              [op.tarea_uuid, usuarioUuid]
            );
          } else {
            await db.run(
              `UPDATE cola_sincronizacion SET intentos = intentos + 1, ultimo_error = ? WHERE id = ?;`,
              [errorHttp?.message || 'Error de red', op.id]
            );
          }
        }
      }

      // 2. Descargar estado del servidor y reconciliar SQLite
      try {
        const tareasServidor = await firstValueFrom(this.tareaApi.listar());
        const tareasServidorUuids = new Set(tareasServidor.map((t) => t.uuid));

        for (const tServ of tareasServidor) {
          const localRes = await db.query(
            `SELECT estado_sincronizacion FROM tareas_locales WHERE uuid = ? AND usuario_uuid = ?;`,
            [tServ.uuid, usuarioUuid]
          );
          const localRow = (localRes.values || [])[0];

          if (!localRow || localRow.estado_sincronizacion === 'SINCRONIZADA') {
            await db.run(
              `INSERT OR REPLACE INTO tareas_locales (uuid, usuario_uuid, titulo, descripcion, completada, creado_en, actualizado_en, estado_sincronizacion) 
               VALUES (?, ?, ?, ?, ?, ?, ?, 'SINCRONIZADA');`,
              [
                tServ.uuid,
                usuarioUuid,
                tServ.titulo,
                tServ.descripcion || null,
                tServ.completada ? 1 : 0,
                tServ.creadoEn || new Date().toISOString(),
                tServ.actualizadoEn || new Date().toISOString(),
              ]
            );
          }
        }

        // Eliminar tareas locales SINCRONIZADAS que ya no existen en el servidor
        const todasLocalesRes = await db.query(
          `SELECT uuid FROM tareas_locales WHERE usuario_uuid = ? AND estado_sincronizacion = 'SINCRONIZADA';`,
          [usuarioUuid]
        );
        for (const row of todasLocalesRes.values || []) {
          if (!tareasServidorUuids.has(row.uuid)) {
            await db.run(`DELETE FROM tareas_locales WHERE uuid = ? AND usuario_uuid = ?;`, [
              row.uuid,
              usuarioUuid,
            ]);
          }
        }

        this.notificarCambioTareas();
      } catch (errSyncGet) {
        this.logger.warn('Error descargando tareas del servidor durante reconciliacion', { error: String(errSyncGet) });
      }

      // 3. Evaluar estado final de la cola
      const pendientesRes = await db.query(
        `SELECT COUNT(*) as total FROM cola_sincronizacion WHERE usuario_uuid = ?;`,
        [usuarioUuid]
      );
      const totalPendientes = (pendientesRes.values || [])[0]?.total || 0;

      const erroresRes = await db.query(
        `SELECT COUNT(*) as total FROM cola_sincronizacion WHERE usuario_uuid = ? AND ultimo_error IS NOT NULL;`,
        [usuarioUuid]
      );
      const totalErrores = (erroresRes.values || [])[0]?.total || 0;

      if (totalErrores > 0) {
        this.actualizarEstado('ERROR', true, totalPendientes, 'Algunos cambios no se pudieron sincronizar.');
      } else if (totalPendientes > 0) {
        this.actualizarEstado('PENDIENTES', true, totalPendientes);
      } else {
        this.actualizarEstado('TODO_SINCRONIZADO', true, 0);
      }
    } catch (errGlobal: any) {
      this.logger.error('Error durante la sincronización', { error: String(errGlobal) });
      this.actualizarEstado('ERROR', true, 0, 'Error de sincronización');
    } finally {
      this.sincronizando = false;
    }
  }

  private inicializarEscuchadores(): void {
    this.conectividad.obtenerEstadoObservable().subscribe((conectado) => {
      this.zone.run(() => {
        if (conectado) {
          this.sincronizar();
        } else {
          this.actualizarEstado('SIN_CONEXION', false);
        }
      });
    });

    if (Capacitor.isNativePlatform()) {
      App.addListener('appStateChange', (state) => {
        if (state.isActive) {
          this.zone.run(() => {
            this.logger.info('Aplicacion regreso al primer plano: iniciando sincronizacion');
            this.sincronizar();
          });
        }
      });
    }
  }

  private actualizarEstado(
    estado: EstadoSincronizacionApp,
    conectado: boolean,
    cambiosPendientes = 0,
    mensajeError: string | null = null
  ): void {
    this.zone.run(() => {
      this.estadoSubject.next({
        estado,
        conectado,
        cambiosPendientes,
        mensajeError,
      });
    });
  }
}
