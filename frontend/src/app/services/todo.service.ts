import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Todo } from '../models/todo.model';
import { SqliteService } from './sqlite.service';

@Injectable({ providedIn: 'root' })
export class TodoService {
  constructor(
    private readonly http: HttpClient,
    private readonly sqliteService: SqliteService,
  ) {}

  async saveOffline(todo: Todo): Promise<void> {
    await this.sqliteService.upsertTodo({ ...todo, pending_sync: true });
  }

  async sync(): Promise<Todo[]> {
    const changes = await this.sqliteService.getPendingChanges();
    const response = await firstValueFrom(
      this.http.post<{ todos: Todo[] }>(`${environment.apiUrl}/sync`, { changes }),
    );

    await this.sqliteService.replaceWithServerTodos(
      response.todos.map((todo) => ({
        ...todo,
        pending_sync: false,
      })),
    );

    return response.todos;
  }
}
