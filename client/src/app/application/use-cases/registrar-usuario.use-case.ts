import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AutenticacionRepositorioPort, RespuestaAutenticacion } from '../../domain/ports/autenticacion-repositorio.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class RegistrarUsuarioUseCase {
  constructor(
    private authRepo: AutenticacionRepositorioPort,
    private logger: LoggerPort
  ) {}

  ejecutar(nombre: string, correo: string, contrasena: string): Observable<RespuestaAutenticacion> {
    this.logger.info('Ejecutando caso de uso: RegistrarUsuario', { correo });
    return this.authRepo.registrar(nombre, correo, contrasena).pipe(
      tap(() => this.logger.info('Usuario registrado exitosamente en el cliente'))
    );
  }
}
