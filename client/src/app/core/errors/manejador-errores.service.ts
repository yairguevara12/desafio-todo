import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class ManejadorErroresService {
  constructor(private logger: LoggerPort) {}

  obtenerMensajeError(error: unknown): string {
    this.logger.error('Procesando error en la aplicacion', { error });

    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        const urlDestino = error.url ? ` (${error.url})` : '';
        return `No fue posible conectar con el servidor${urlDestino}. Verifique su conexion a internet.`;
      }
      if (error.error && typeof error.error === 'object') {
        if (error.error.mensaje) {
          return error.error.mensaje;
        }
      }
      if (error.status === 401) {
        return 'Su sesion ha expirado o las credenciales no son validas.';
      }
      if (error.status === 404) {
        return 'El recurso solicitado no existe.';
      }
      if (error.status === 409) {
        return 'El recurso ya existe o genera un conflicto.';
      }
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Ocurrio un error inesperado. Intente nuevamente.';
  }
}
