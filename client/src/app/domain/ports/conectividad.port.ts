import { Observable } from 'rxjs';

export abstract class ConectividadPort {
  abstract estaConectado(): Promise<boolean>;
  abstract obtenerEstadoObservable(): Observable<boolean>;
}
