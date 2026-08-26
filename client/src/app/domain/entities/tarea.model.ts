import { EstadoSincronizacion } from './estado-sincronizacion.enum';

export interface Tarea {
  uuid: string;
  titulo: string;
  descripcion?: string | null;
  completada: boolean;
  creadoEn?: string | null;
  actualizadoEn?: string | null;
  estadoSincronizacion?: EstadoSincronizacion;
}
