import { Injectable } from '@angular/core';
import { Observable, from, map } from 'rxjs';
import { Tarea } from '../../domain/entities/tarea.model';
import { TareaRepositorioPort } from '../../domain/ports/tarea-repositorio.port';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';
import { SqliteService } from './sqlite.service';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class TareaSqliteAdapter implements TareaRepositorioPort {
  constructor(
    private sqliteService: SqliteService,
    private tokenStorage: TokenStoragePort,
    private logger: LoggerPort
  ) {}

  listar(): Observable<Tarea[]> {
    return from(this.ejecutarListar());
  }

  crear(tarea: { uuid: string; titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea> {
    return from(this.ejecutarCrear(tarea));
  }

  actualizar(uuid: string, tarea: { titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea> {
    return from(this.ejecutarActualizar(uuid, tarea));
  }

  eliminar(uuid: string): Observable<void> {
    return from(this.ejecutarEliminar(uuid));
  }

  private async obtenerUsuarioUuidActual(): Promise<string> {
    const uuid = await this.tokenStorage.obtenerUsuarioUuid();
    return uuid || 'usuario_anonimo';
  }

  private async ejecutarListar(): Promise<Tarea[]> {
    const db = await this.sqliteService.obtenerConexion();
    if (!db) return [];

    const usuarioUuid = await this.obtenerUsuarioUuidActual();
    const res = await db.query(
      `SELECT * FROM tareas_locales 
       WHERE usuario_uuid = ? AND estado_sincronizacion != 'PENDIENTE_ELIMINACION' 
       ORDER BY creado_en DESC;`,
      [usuarioUuid]
    );

    const filas = res.values || [];
    return filas.map((row: any) => ({
      uuid: row.uuid,
      titulo: row.titulo,
      descripcion: row.descripcion,
      completada: Boolean(row.completada),
      creadoEn: row.creado_en,
      actualizadoEn: row.actualizado_en,
      estadoSincronizacion: row.estado_sincronizacion,
    }));
  }

  private async ejecutarCrear(tarea: { uuid: string; titulo: string; descripcion?: string | null; completada: boolean }): Promise<Tarea> {
    const db = await this.sqliteService.obtenerConexion();
    const usuarioUuid = await this.obtenerUsuarioUuidActual();
    const fechaAhora = new Date().toISOString();

    const payloadObj = {
      uuid: tarea.uuid,
      titulo: tarea.titulo,
      descripcion: tarea.descripcion || null,
      completada: Boolean(tarea.completada),
    };
    const payloadJson = JSON.stringify(payloadObj);

    if (db) {
      const setStatements = [
        {
          statement: `INSERT INTO tareas_locales (uuid, usuario_uuid, titulo, descripcion, completada, creado_en, actualizado_en, estado_sincronizacion) 
                      VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDIENTE');`,
          values: [tarea.uuid, usuarioUuid, tarea.titulo, tarea.descripcion || null, tarea.completada ? 1 : 0, fechaAhora, fechaAhora],
        },
        {
          statement: `INSERT INTO cola_sincronizacion (usuario_uuid, tarea_uuid, operacion, payload_json, intentos, creado_en) 
                      VALUES (?, ?, 'CREAR', ?, 0, ?);`,
          values: [usuarioUuid, tarea.uuid, payloadJson, fechaAhora],
        },
      ];

      await db.executeSet(setStatements);
      this.logger.info('Tarea guardada e insertada en cola SQLite', { uuid: tarea.uuid });
    }

    return {
      uuid: tarea.uuid,
      titulo: tarea.titulo,
      descripcion: tarea.descripcion || null,
      completada: Boolean(tarea.completada),
      creadoEn: fechaAhora,
      actualizadoEn: fechaAhora,
      estadoSincronizacion: 'PENDIENTE',
    };
  }

  private async ejecutarActualizar(uuid: string, tarea: { titulo: string; descripcion?: string | null; completada: boolean }): Promise<Tarea> {
    const db = await this.sqliteService.obtenerConexion();
    const usuarioUuid = await this.obtenerUsuarioUuidActual();
    const fechaAhora = new Date().toISOString();

    const payloadObj = {
      uuid,
      titulo: tarea.titulo,
      descripcion: tarea.descripcion || null,
      completada: Boolean(tarea.completada),
    };
    const payloadJson = JSON.stringify(payloadObj);

    if (db) {
      // Buscar si existe una operacion CREAR o ACTUALIZAR pendiente
      const colaRes = await db.query(
        `SELECT id, operacion FROM cola_sincronizacion WHERE usuario_uuid = ? AND tarea_uuid = ?;`,
        [usuarioUuid, uuid]
      );
      const operacionesPendientes = colaRes.values || [];
      const tieneCrear = operacionesPendientes.some((op: any) => op.operacion === 'CREAR');
      const tieneActualizar = operacionesPendientes.some((op: any) => op.operacion === 'ACTUALIZAR');

      const setStatements: any[] = [
        {
          statement: `UPDATE tareas_locales 
                      SET titulo = ?, descripcion = ?, completada = ?, actualizado_en = ?, estado_sincronizacion = 'PENDIENTE' 
                      WHERE uuid = ? AND usuario_uuid = ?;`,
          values: [tarea.titulo, tarea.descripcion || null, tarea.completada ? 1 : 0, fechaAhora, uuid, usuarioUuid],
        },
      ];

      if (tieneCrear) {
        setStatements.push({
          statement: `UPDATE cola_sincronizacion SET payload_json = ? WHERE usuario_uuid = ? AND tarea_uuid = ? AND operacion = 'CREAR';`,
          values: [payloadJson, usuarioUuid, uuid],
        });
      } else if (tieneActualizar) {
        setStatements.push({
          statement: `UPDATE cola_sincronizacion SET payload_json = ? WHERE usuario_uuid = ? AND tarea_uuid = ? AND operacion = 'ACTUALIZAR';`,
          values: [payloadJson, usuarioUuid, uuid],
        });
      } else {
        setStatements.push({
          statement: `INSERT INTO cola_sincronizacion (usuario_uuid, tarea_uuid, operacion, payload_json, intentos, creado_en) 
                      VALUES (?, ?, 'ACTUALIZAR', ?, 0, ?);`,
          values: [usuarioUuid, uuid, payloadJson, fechaAhora],
        });
      }

      await db.executeSet(setStatements);
      this.logger.info('Tarea actualizada y compactada en cola SQLite', { uuid });
    }

    return {
      uuid,
      titulo: tarea.titulo,
      descripcion: tarea.descripcion || null,
      completada: Boolean(tarea.completada),
      actualizadoEn: fechaAhora,
      estadoSincronizacion: 'PENDIENTE',
    };
  }

  private async ejecutarEliminar(uuid: string): Promise<void> {
    const db = await this.sqliteService.obtenerConexion();
    const usuarioUuid = await this.obtenerUsuarioUuidActual();
    const fechaAhora = new Date().toISOString();

    if (db) {
      const tareaRes = await db.query(
        `SELECT estado_sincronizacion FROM tareas_locales WHERE uuid = ? AND usuario_uuid = ?;`,
        [uuid, usuarioUuid]
      );
      const tareaFila = (tareaRes.values || [])[0];

      const colaRes = await db.query(
        `SELECT id, operacion FROM cola_sincronizacion WHERE usuario_uuid = ? AND tarea_uuid = ?;`,
        [usuarioUuid, uuid]
      );
      const operaciones = colaRes.values || [];
      const tieneCrear = operaciones.some((op: any) => op.operacion === 'CREAR');

      const setStatements: any[] = [];

      if (!tareaFila || tareaFila.estado_sincronizacion === 'PENDIENTE' || tieneCrear) {
        // La tarea nunca fue sincronizada al servidor: eliminar localmente por completo
        setStatements.push({
          statement: `DELETE FROM tareas_locales WHERE uuid = ? AND usuario_uuid = ?;`,
          values: [uuid, usuarioUuid],
        });
        setStatements.push({
          statement: `DELETE FROM cola_sincronizacion WHERE tarea_uuid = ? AND usuario_uuid = ?;`,
          values: [uuid, usuarioUuid],
        });
      } else {
        // La tarea ya existia en el servidor: marcar PENDIENTE_ELIMINACION y agregar ELIMINAR a la cola
        setStatements.push({
          statement: `UPDATE tareas_locales SET estado_sincronizacion = 'PENDIENTE_ELIMINACION' WHERE uuid = ? AND usuario_uuid = ?;`,
          values: [uuid, usuarioUuid],
        });
        setStatements.push({
          statement: `DELETE FROM cola_sincronizacion WHERE tarea_uuid = ? AND usuario_uuid = ? AND operacion = 'ACTUALIZAR';`,
          values: [uuid, usuarioUuid],
        });
        const tieneEliminar = operaciones.some((op: any) => op.operacion === 'ELIMINAR');
        if (!tieneEliminar) {
          setStatements.push({
            statement: `INSERT INTO cola_sincronizacion (usuario_uuid, tarea_uuid, operacion, payload_json, intentos, creado_en) 
                        VALUES (?, ?, 'ELIMINAR', '{}', 0, ?);`,
            values: [usuarioUuid, uuid, fechaAhora],
          });
        }
      }

      await db.executeSet(setStatements);
      this.logger.info('Tarea marcada para eliminacion en SQLite', { uuid });
    }
  }
}
