import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Observable, tap } from 'rxjs';
import { Tarea } from '../domain/entities/tarea.model';
import { TareaRepositorioPort } from '../domain/ports/tarea-repositorio.port';
import { TareaApiAdapter } from './api/tarea-api.adapter';
import { TareaSqliteAdapter } from './sqlite/tarea-sqlite.adapter';
import { SincronizacionService } from './sync/sincronizacion.service';

@Injectable({
  providedIn: 'root',
})
export class TareaDelegadorAdapter implements TareaRepositorioPort {
  constructor(
    private apiAdapter: TareaApiAdapter,
    private sqliteAdapter: TareaSqliteAdapter,
    private sincronizacionService: SincronizacionService
  ) {}

  listar(): Observable<Tarea[]> {
    if (Capacitor.isNativePlatform()) {
      return this.sqliteAdapter.listar();
    }
    return this.apiAdapter.listar();
  }

  crear(tarea: { uuid: string; titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea> {
    if (Capacitor.isNativePlatform()) {
      return this.sqliteAdapter.crear(tarea).pipe(
        tap(() => this.sincronizacionService.sincronizar())
      );
    }
    return this.apiAdapter.crear(tarea);
  }

  actualizar(uuid: string, tarea: { titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea> {
    if (Capacitor.isNativePlatform()) {
      return this.sqliteAdapter.actualizar(uuid, tarea).pipe(
        tap(() => this.sincronizacionService.sincronizar())
      );
    }
    return this.apiAdapter.actualizar(uuid, tarea);
  }

  eliminar(uuid: string): Observable<void> {
    if (Capacitor.isNativePlatform()) {
      return this.sqliteAdapter.eliminar(uuid).pipe(
        tap(() => this.sincronizacionService.sincronizar())
      );
    }
    return this.apiAdapter.eliminar(uuid);
  }
}
