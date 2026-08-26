import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Tarea } from '../../domain/entities/tarea.model';
import { TareaRepositorioPort } from '../../domain/ports/tarea-repositorio.port';
import { obtenerApiUrl } from '../../core/config/api-config';

interface RespuestaApiListaTareas {
  exito: boolean;
  mensaje: string;
  datos: {
    tareas: any[];
  };
  idSeguimiento?: string;
}

interface RespuestaApiTarea {
  exito: boolean;
  mensaje: string;
  datos: {
    tarea: any;
  };
  idSeguimiento?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TareaApiAdapter implements TareaRepositorioPort {
  constructor(private http: HttpClient) {}

  private get baseUrl(): string {
    return `${obtenerApiUrl()}/tareas`;
  }

  listar(): Observable<Tarea[]> {
    return this.http.get<RespuestaApiListaTareas>(this.baseUrl).pipe(
      map((res) => {
        const tareasRaw = res && res.datos && Array.isArray(res.datos.tareas) ? res.datos.tareas : [];
        return tareasRaw.map((item: any) => ({
          uuid: item.uuid,
          titulo: item.titulo,
          descripcion: item.descripcion,
          completada: Boolean(item.completada),
          creadoEn: item.creadoEn,
          actualizadoEn: item.actualizadoEn,
        }));
      })
    );
  }

  crear(tarea: { uuid: string; titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea> {
    return this.http.post<RespuestaApiTarea>(this.baseUrl, tarea).pipe(
      map((res) => {
        const item = res?.datos?.tarea;
        return {
          uuid: item?.uuid || tarea.uuid,
          titulo: item?.titulo || tarea.titulo,
          descripcion: item?.descripcion || tarea.descripcion,
          completada: Boolean(item?.completada),
          creadoEn: item?.creadoEn,
          actualizadoEn: item?.actualizadoEn,
        };
      })
    );
  }

  actualizar(uuid: string, tarea: { titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea> {
    return this.http.put<RespuestaApiTarea>(`${this.baseUrl}/${uuid}`, tarea).pipe(
      map((res) => {
        const item = res?.datos?.tarea;
        return {
          uuid: item?.uuid || uuid,
          titulo: item?.titulo || tarea.titulo,
          descripcion: item?.descripcion || tarea.descripcion,
          completada: Boolean(item?.completada),
          creadoEn: item?.creadoEn,
          actualizadoEn: item?.actualizadoEn,
        };
      })
    );
  }

  eliminar(uuid: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${uuid}`);
  }
}
