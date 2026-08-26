import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Todo } from '../models/todo.model';
import { TodoService } from './todo.service';

@Injectable({ providedIn: 'root' })
export class SyncService {
  readonly syncing$ = new BehaviorSubject<boolean>(false);

  constructor(private readonly todoService: TodoService) {}

  async syncIfOnline(): Promise<Todo[] | null> {
    if (!navigator.onLine) {
      return null;
    }

    this.syncing$.next(true);
    try {
      return await this.todoService.sync();
    } finally {
      this.syncing$.next(false);
    }
  }
}
