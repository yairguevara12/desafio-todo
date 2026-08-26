import { Injectable } from '@angular/core';
import { Observable, from, switchMap, tap, map } from 'rxjs';
import { AutenticacionRepositorioPort, RespuestaAutenticacion } from '../../domain/ports/autenticacion-repositorio.port';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class IniciarSesionUseCase {
  constructor(
    private authRepo: AutenticacionRepositorioPort,
    private tokenStorage: TokenStoragePort,
    private logger: LoggerPort
  ) {}

  ejecutar(correo: string, contrasena: string): Observable<RespuestaAutenticacion> {
    this.logger.info('Ejecutando caso de uso: IniciarSesion', { correo });
    return this.authRepo.iniciarSesion(correo, contrasena).pipe(
      switchMap((res) =>
        from(this.tokenStorage.guardarToken(res.token)).pipe(
          tap(() => this.logger.info('Inicio de sesion exitoso y token guardado en cliente')),
          map(() => res)
        )
      )
    );
  }
}
