import { Capacitor } from '@capacitor/core';
import { environment } from '../../../environments/environment';

export function obtenerApiUrl(): string {
  if (Capacitor.isNativePlatform()) {
    return environment.apiUrlNativa || 'http://10.0.2.2:8000/api/v1';
  }
  return environment.apiUrl || 'http://127.0.0.1:8000/api/v1';
}
