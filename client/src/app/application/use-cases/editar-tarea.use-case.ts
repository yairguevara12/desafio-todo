import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Tarea } from '../../domain/entities/tarea.model';
import { TareaRepositorioPort } from '../../domain/ports/tarea-repositorio.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class EditarTareaUseCase {
  constructor(
    private tareaRepo: TareaRepositorioPort,
    private logger: LoggerPort
  ) {}

  ejecutar(uuid: string, titulo: string, descripcion: string | null | undefined, completada: boolean): Observable<Tarea> {
    this.logger.info('Ejecutando caso de uso: EditarTarea', { uuid, titulo, completada });

    return this.tareaRepo.actualizar(uuid, {
      titulo,
      descripcion: descripcion || null,
      completada,
    });
  }
}
