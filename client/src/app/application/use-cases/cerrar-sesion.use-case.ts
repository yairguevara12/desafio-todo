import { Injectable } from '@angular/core';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class CerrarSesionUseCase {
  constructor(
    private tokenStorage: TokenStoragePort,
    private logger: LoggerPort
  ) {}

  async ejecutar(): Promise<void> {
    this.logger.info('Ejecutando caso de uso: CerrarSesion');
    await this.tokenStorage.eliminarToken();
  }
}
