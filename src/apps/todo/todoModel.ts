import { pool } from '../../../db';

// DBの1行（todo_tasks）に対応する型。APIのJSONにもそのまま使う。
export interface TodoTask {
  id: number;
  title: string;
  completed: boolean;
  created_at: Date;
  updated_at: Date;
}

const COLUMNS = 'id, title, completed, created_at, updated_at';

// REQ-01: 一覧（新しい順）。0件なら空配列
export async function findAll(): Promise<TodoTask[]> {
  const result = await pool.query<TodoTask>(
    `SELECT ${COLUMNS} FROM todo_tasks ORDER BY created_at DESC, id DESC`
  );
  return result.rows;
}

// REQ-02: 登録
export async function create(title: string): Promise<TodoTask> {
  const result = await pool.query<TodoTask>(
    `INSERT INTO todo_tasks (title) VALUES ($1) RETURNING ${COLUMNS}`,
    [title]
  );
  return result.rows[0];
}

// REQ-03: 完了状態の部分更新。対象がなければ null
export async function updateCompleted(id: number, completed: boolean): Promise<TodoTask | null> {
  const result = await pool.query<TodoTask>(
    `UPDATE todo_tasks SET completed = $1, updated_at = NOW() WHERE id = $2 RETURNING ${COLUMNS}`,
    [completed, id]
  );
  return result.rows[0] ?? null;
}

// REQ-04: 削除。削除できたら true、対象がなければ false
export async function remove(id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM todo_tasks WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}
