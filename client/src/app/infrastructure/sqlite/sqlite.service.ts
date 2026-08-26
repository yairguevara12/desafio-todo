import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { LoggerPort } from '../../domain/ports/logger.port';

const NOMBRE_DB = 'todo_app_local.db';

@Injectable({
  providedIn: 'root',
})
export class SqliteService {
  private sqliteConnection?: SQLiteConnection;
  private dbConnection?: SQLiteDBConnection;
  private inicializado = false;
  private inicializandoPromise?: Promise<SQLiteDBConnection | null>;

  constructor(private logger: LoggerPort) {}

  async inicializarBaseDatos(): Promise<SQLiteDBConnection | null> {
    if (!Capacitor.isNativePlatform()) {
      this.logger.info('Plataforma Web detectada: Omitiendo inicializacion de SQLite');
      return null;
    }

    if (this.inicializado && this.dbConnection) {
      return this.dbConnection;
    }

    if (this.inicializandoPromise) {
      return this.inicializandoPromise;
    }

    this.inicializandoPromise = this.ejecutarInicializacion();
    try {
      return await this.inicializandoPromise;
    } finally {
      this.inicializandoPromise = undefined;
    }
  }

  async obtenerConexion(): Promise<SQLiteDBConnection | null> {
    if (!Capacitor.isNativePlatform()) {
      return null;
    }
    if (!this.inicializado || !this.dbConnection) {
      return await this.inicializarBaseDatos();
    }
    return this.dbConnection;
  }

  private async ejecutarInicializacion(): Promise<SQLiteDBConnection | null> {
    try {
      this.logger.info('Inicializando SQLite en plataforma nativa...');
      if (!this.sqliteConnection) {
        this.sqliteConnection = new SQLiteConnection(CapacitorSQLite);
      }
      
      const isConn = await this.sqliteConnection.isConnection(NOMBRE_DB, false);

      if (isConn.result) {
        this.dbConnection = await this.sqliteConnection.retrieveConnection(NOMBRE_DB, false);
      } else {
        this.dbConnection = await this.sqliteConnection.createConnection(
          NOMBRE_DB,
          false,
          'no-encryption',
          1,
          false
        );
      }

      await this.dbConnection.open();
      await this.crearTablasEIndices(this.dbConnection);
      this.inicializado = true;
      this.logger.info('Base de datos SQLite inicializada exitosamente');
      return this.dbConnection;
    } catch (err: any) {
      this.logger.error('Error inicializando SQLite', { error: err?.message || err });
      throw err;
    }
  }

  private async crearTablasEIndices(db: SQLiteDBConnection): Promise<void> {
    const scriptDDL = `
      CREATE TABLE IF NOT EXISTS tareas_locales (
        uuid TEXT PRIMARY KEY,
        usuario_uuid TEXT NOT NULL,
        titulo TEXT NOT NULL,
        descripcion TEXT,
        completada INTEGER NOT NULL DEFAULT 0,
        creado_en TEXT NOT NULL,
        actualizado_en TEXT NOT NULL,
        estado_sincronizacion TEXT NOT NULL DEFAULT 'PENDIENTE'
      );

      CREATE INDEX IF NOT EXISTS idx_tareas_locales_usuario_estado 
        ON tareas_locales(usuario_uuid, estado_sincronizacion);

      CREATE TABLE IF NOT EXISTS cola_sincronizacion (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_uuid TEXT NOT NULL,
        tarea_uuid TEXT NOT NULL,
        operacion TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        intentos INTEGER NOT NULL DEFAULT 0,
        ultimo_error TEXT,
        creado_en TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_cola_sincronizacion_usuario 
        ON cola_sincronizacion(usuario_uuid, creado_en);
    `;

    await db.execute(scriptDDL);
  }
}
