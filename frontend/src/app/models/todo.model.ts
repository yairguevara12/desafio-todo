export interface Todo {
  id?: number;
  sync_token: string;
  title: string;
  completed: boolean;
  updated_at_client: string;
  pending_sync: boolean;
}

export type TodoChangeAction = 'create' | 'update' | 'delete';

export interface TodoChange {
  sync_token: string;
  action: TodoChangeAction;
  title?: string;
  completed?: boolean;
  updated_at_client?: string;
}
