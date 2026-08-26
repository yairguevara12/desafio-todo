import { Injectable } from '@angular/core';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';

@Injectable({
  providedIn: 'root',
})
export class LocalStorageTokenAdapter implements TokenStoragePort {
  private readonly LLAVE_TOKEN = 'jwt_token_desafio_todo';
  private readonly LLAVE_USUARIO_UUID = 'usuario_uuid_desafio_todo';
  private readonly LLAVE_EXPIRACION = 'token_expiracion_desafio_todo';

  async obtenerToken(): Promise<string | null> {
    return localStorage.getItem(this.LLAVE_TOKEN);
  }

  async guardarToken(token: string): Promise<void> {
    localStorage.setItem(this.LLAVE_TOKEN, token);
    const payload = this.decodificarJwt(token);
    if (payload?.sub) {
      localStorage.setItem(this.LLAVE_USUARIO_UUID, payload.sub);
    }
    if (payload?.exp) {
      localStorage.setItem(this.LLAVE_EXPIRACION, (payload.exp * 1000).toString());
    }
  }

  async eliminarToken(): Promise<void> {
    localStorage.removeItem(this.LLAVE_TOKEN);
    localStorage.removeItem(this.LLAVE_USUARIO_UUID);
    localStorage.removeItem(this.LLAVE_EXPIRACION);
  }

  async obtenerUsuarioUuid(): Promise<string | null> {
    const val = localStorage.getItem(this.LLAVE_USUARIO_UUID);
    if (val) return val;
    const token = await this.obtenerToken();
    if (!token) return null;
    const payload = this.decodificarJwt(token);
    return payload?.sub || null;
  }

  async obtenerExpiracion(): Promise<number | null> {
    const val = localStorage.getItem(this.LLAVE_EXPIRACION);
    if (val) return Number(val);
    const token = await this.obtenerToken();
    if (!token) return null;
    const payload = this.decodificarJwt(token);
    return payload?.exp ? payload.exp * 1000 : null;
  }

  async esTokenValido(): Promise<boolean> {
    const token = await this.obtenerToken();
    if (!token) return false;
    const exp = await this.obtenerExpiracion();
    if (!exp) return true;
    return Date.now() < exp;
  }

  private decodificarJwt(token: string): any | null {
    try {
      const partes = token.split('.');
      if (partes.length !== 3) return null;
      const base64Url = partes[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  }
}
