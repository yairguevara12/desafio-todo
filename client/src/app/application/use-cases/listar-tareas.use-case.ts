import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Tarea } from '../../domain/entities/tarea.model';
import { TareaRepositorioPort } from '../../domain/ports/tarea-repositorio.port';
import { LoggerPort } from '../../domain/ports/logger.port';

@Injectable({
  providedIn: 'root',
})
export class ListarTareasUseCase {
  constructor(
    private tareaRepo: TareaRepositorioPort,
    private logger: LoggerPort
  ) {}

  ejecutar(): Observable<Tarea[]> {
    this.logger.info('Ejecutando caso de uso: ListarTareas');
    return this.tareaRepo.listar();
  }
}
