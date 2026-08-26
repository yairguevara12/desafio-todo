import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';

const LLAVE_TOKEN = 'jwt_token';
const LLAVE_USUARIO_UUID = 'usuario_uuid';
const LLAVE_EXPIRACION = 'token_expiracion';

@Injectable({
  providedIn: 'root',
})
export class TokenStorageAdapter implements TokenStoragePort {
  private esNativo = Capacitor.isNativePlatform();

  async guardarToken(token: string): Promise<void> {
    const payload = this.decodificarJwt(token);
    const usuarioUuid = payload?.sub || null;
    const expiracion = payload?.exp ? payload.exp * 1000 : null;

    if (this.esNativo) {
      await Preferences.set({ key: LLAVE_TOKEN, value: token });
      if (usuarioUuid) {
        await Preferences.set({ key: LLAVE_USUARIO_UUID, value: usuarioUuid });
      }
      if (expiracion) {
        await Preferences.set({ key: LLAVE_EXPIRACION, value: expiracion.toString() });
      }
    } else {
      localStorage.setItem(LLAVE_TOKEN, token);
      if (usuarioUuid) {
        localStorage.setItem(LLAVE_USUARIO_UUID, usuarioUuid);
      }
      if (expiracion) {
        localStorage.setItem(LLAVE_EXPIRACION, expiracion.toString());
      }
    }
  }

  async obtenerToken(): Promise<string | null> {
    if (this.esNativo) {
      const res = await Preferences.get({ key: LLAVE_TOKEN });
      return res.value;
    } else {
      return localStorage.getItem(LLAVE_TOKEN);
    }
  }

  async obtenerUsuarioUuid(): Promise<string | null> {
    if (this.esNativo) {
      const res = await Preferences.get({ key: LLAVE_USUARIO_UUID });
      if (res.value) return res.value;
    } else {
      const val = localStorage.getItem(LLAVE_USUARIO_UUID);
      if (val) return val;
    }

    const token = await this.obtenerToken();
    if (!token) return null;
    const payload = this.decodificarJwt(token);
    return payload?.sub || null;
  }

  async obtenerExpiracion(): Promise<number | null> {
    if (this.esNativo) {
      const res = await Preferences.get({ key: LLAVE_EXPIRACION });
      if (res.value) return Number(res.value);
    } else {
      const val = localStorage.getItem(LLAVE_EXPIRACION);
      if (val) return Number(val);
    }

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

  async eliminarToken(): Promise<void> {
    if (this.esNativo) {
      await Preferences.remove({ key: LLAVE_TOKEN });
      await Preferences.remove({ key: LLAVE_USUARIO_UUID });
      await Preferences.remove({ key: LLAVE_EXPIRACION });
    } else {
      localStorage.removeItem(LLAVE_TOKEN);
      localStorage.removeItem(LLAVE_USUARIO_UUID);
      localStorage.removeItem(LLAVE_EXPIRACION);
    }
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
