import { Injectable, NgZone } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConectividadPort } from '../../domain/ports/conectividad.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class ConectividadService implements ConectividadPort {
  private estadoConectadoSubject = new BehaviorSubject<boolean>(true);

  constructor(private zone: NgZone, private logger: LoggerPort) {
    this.inicializarEscuchadores();
  }

  async estaConectado(): Promise<boolean> {
    if (Capacitor.isNativePlatform()) {
      const status = await Network.getStatus();
      return status.connected;
    }
    return navigator.onLine;
  }

  obtenerEstadoObservable(): Observable<boolean> {
    return this.estadoConectadoSubject.asObservable();
  }

  private async inicializarEscuchadores(): Promise<void> {
    const estadoInicial = await this.estaConectado();
    this.estadoConectadoSubject.next(estadoInicial);

    if (Capacitor.isNativePlatform()) {
      Network.addListener('networkStatusChange', (status) => {
        this.zone.run(() => {
          this.logger.info('Cambio de conectividad detectado (Nativo)', { conectado: status.connected });
          this.estadoConectadoSubject.next(status.connected);
        });
      });
    } else {
      window.addEventListener('online', () => {
        this.zone.run(() => {
          this.logger.info('Cambio de conectividad detectado (Web: Online)');
          this.estadoConectadoSubject.next(true);
        });
      });

      window.addEventListener('offline', () => {
        this.zone.run(() => {
          this.logger.info('Cambio de conectividad detectado (Web: Offline)');
          this.estadoConectadoSubject.next(false);
        });
      });
    }
  }
}
