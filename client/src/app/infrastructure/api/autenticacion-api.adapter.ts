import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AutenticacionRepositorioPort, RespuestaAutenticacion } from '../../domain/ports/autenticacion-repositorio.port';
import { obtenerApiUrl } from '../../core/config/api-config';

interface RespuestaApiAuth {
  exito: boolean;
  mensaje: string;
  datos: {
    usuario: {
      uuid: string;
      nombre: string;
      correo: string;
    };
    token: string;
  };
  idSeguimiento?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AutenticacionApiAdapter implements AutenticacionRepositorioPort {
  constructor(private http: HttpClient) {}

  private get baseUrl(): string {
    return `${obtenerApiUrl()}/autenticacion`;
  }

  registrar(nombre: string, correo: string, contrasena: string): Observable<RespuestaAutenticacion> {
    return this.http.post<RespuestaApiAuth>(`${this.baseUrl}/registro`, { nombre, correo, contrasena }).pipe(
      map((res) => ({
        usuario: res.datos.usuario,
        token: res.datos.token,
      }))
    );
  }

  iniciarSesion(correo: string, contrasena: string): Observable<RespuestaAutenticacion> {
    return this.http.post<RespuestaApiAuth>(`${this.baseUrl}/inicio-sesion`, { correo, contrasena }).pipe(
      map((res) => ({
        usuario: res.datos.usuario,
        token: res.datos.token,
      }))
    );
  }
}
