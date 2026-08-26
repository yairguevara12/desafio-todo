import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Tarea } from '../../domain/entities/tarea.model';
import { TareaRepositorioPort } from '../../domain/ports/tarea-repositorio.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class CambiarEstadoTareaUseCase {
  constructor(
    private tareaRepo: TareaRepositorioPort,
    private logger: LoggerPort
  ) {}

  ejecutar(tarea: Tarea): Observable<Tarea> {
    this.logger.info('Ejecutando caso de uso: CambiarEstadoTarea', { uuid: tarea.uuid, completada: tarea.completada });

    return this.tareaRepo.actualizar(tarea.uuid, {
      titulo: tarea.titulo,
      descripcion: tarea.descripcion,
      completada: tarea.completada,
    });
  }
}
