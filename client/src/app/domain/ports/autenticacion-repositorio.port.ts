import { Observable } from 'rxjs';
import { Usuario } from '../entities/usuario.model';

export interface RespuestaAutenticacion {
  usuario: Usuario;
  token: string;
}

export abstract class AutenticacionRepositorioPort {
  abstract registrar(nombre: string, correo: string, contrasena: string): Observable<RespuestaAutenticacion>;
  abstract iniciarSesion(correo: string, contrasena: string): Observable<RespuestaAutenticacion>;
}
