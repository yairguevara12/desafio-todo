import { Observable } from 'rxjs';
import { Tarea } from '../entities/tarea.model';

export abstract class TareaRepositorioPort {
  abstract listar(): Observable<Tarea[]>;
  abstract crear(tarea: { uuid: string; titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea>;
  abstract actualizar(uuid: string, tarea: { titulo: string; descripcion?: string | null; completada: boolean }): Observable<Tarea>;
  abstract eliminar(uuid: string): Observable<void>;
}
