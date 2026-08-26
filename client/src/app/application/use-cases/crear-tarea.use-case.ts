import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Tarea } from '../../domain/entities/tarea.model';
import { TareaRepositorioPort } from '../../domain/ports/tarea-repositorio.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class CrearTareaUseCase {
  constructor(
    private tareaRepo: TareaRepositorioPort,
    private logger: LoggerPort
  ) {}

  ejecutar(titulo: string, descripcion?: string | null): Observable<Tarea> {
    const uuid = crypto.randomUUID();
    this.logger.info('Ejecutando caso de uso: CrearTarea', { uuid, titulo });

    return this.tareaRepo.crear({
      uuid,
      titulo,
      descripcion: descripcion || null,
      completada: false,
    });
  }
}
