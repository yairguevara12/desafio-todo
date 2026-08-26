import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TareaRepositorioPort } from '../../domain/ports/tarea-repositorio.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class EliminarTareaUseCase {
  constructor(
    private tareaRepo: TareaRepositorioPort,
    private logger: LoggerPort
  ) {}

  ejecutar(uuid: string): Observable<void> {
    this.logger.info('Ejecutando caso de uso: EliminarTarea', { uuid });
    return this.tareaRepo.eliminar(uuid);
  }
}
