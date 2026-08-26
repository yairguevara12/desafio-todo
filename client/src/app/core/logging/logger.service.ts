import { Injectable } from '@angular/core';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class LoggerService implements LoggerPort {
  info(mensaje: string, contexto?: Record<string, unknown>): void {
    console.log(`[INFO] ${mensaje}`, contexto ? contexto : '');
  }

  warning(mensaje: string, contexto?: Record<string, unknown>): void {
    console.warn(`[WARN] ${mensaje}`, contexto ? contexto : '');
  }

  warn(mensaje: string, contexto?: Record<string, unknown>): void {
    console.warn(`[WARN] ${mensaje}`, contexto ? contexto : '');
  }

  error(mensaje: string, contexto?: Record<string, unknown>): void {
    console.error(`[ERROR] ${mensaje}`, contexto ? contexto : '');
  }
}
