import { Injectable } from '@angular/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
} from '@capacitor-community/sqlite';
import { Todo, TodoChange } from '../models/todo.model';

@Injectable({ providedIn: 'root' })
export class SqliteService {
  private db?: SQLiteDBConnection;

  async init(): Promise<void> {
    if (this.db) {
      return;
    }

    const sqlite = new SQLiteConnection(CapacitorSQLite);
    this.db = await sqlite.createConnection('todo_local', false, 'no-encryption', 1, false);
    await this.db.open();
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY,
        sync_token TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        updated_at_client TEXT NOT NULL,
        pending_sync INTEGER NOT NULL DEFAULT 1
      );
    `);
  }

  async upsertTodo(todo: Todo): Promise<void> {
    await this.ensureDb();
    await this.db!.run(
      `INSERT INTO todos (id, sync_token, title, completed, updated_at_client, pending_sync)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(sync_token) DO UPDATE SET
       title=excluded.title,
       completed=excluded.completed,
       updated_at_client=excluded.updated_at_client,
       pending_sync=excluded.pending_sync`,
      [
        todo.id ?? null,
        todo.sync_token,
        todo.title,
        todo.completed ? 1 : 0,
        todo.updated_at_client,
        todo.pending_sync ? 1 : 0,
      ],
    );
  }

  async replaceWithServerTodos(todos: Todo[]): Promise<void> {
    await this.ensureDb();
    await this.db!.execute('DELETE FROM todos');
    for (const todo of todos) {
      await this.upsertTodo({ ...todo, pending_sync: false });
    }
  }

  async getPendingChanges(): Promise<TodoChange[]> {
    await this.ensureDb();
    const rows = await this.db!.query(
      `SELECT sync_token, title, completed, updated_at_client
       FROM todos
       WHERE pending_sync = 1`,
    );

    return (rows.values ?? []).map((row) => ({
      sync_token: row.sync_token as string,
      action: 'update',
      title: row.title as string,
      completed: Boolean(row.completed),
      updated_at_client: row.updated_at_client as string,
    }));
  }

  private async ensureDb(): Promise<void> {
    if (!this.db) {
      await this.init();
    }
  }
}
