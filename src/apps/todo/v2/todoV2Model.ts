import { pool } from '../../../../db';
import { TodoTask } from '../todoModel';

export const PRIORITIES = ['low', 'medium', 'high'] as const;
export type Priority = (typeof PRIORITIES)[number];
export type TodoTaskV2 = TodoTask & { priority: Priority };

const COLUMNS = 'id, title, completed, priority, created_at, updated_at';

// null の条件は絞り込まない
export async function findAll(completed: boolean | null, priority: Priority | null): Promise<TodoTaskV2[]> {
  const result = await pool.query<TodoTaskV2>(
    `SELECT ${COLUMNS} FROM todo_tasks
      WHERE ($1::boolean IS NULL OR completed = $1)
        AND ($2::text IS NULL OR priority = $2)
      ORDER BY created_at DESC, id DESC`,
    [completed, priority]
  );
  return result.rows;
}

export async function create(title: string, priority: Priority): Promise<TodoTaskV2> {
  const result = await pool.query<TodoTaskV2>(
    `INSERT INTO todo_tasks (title, priority) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [title, priority]
  );
  return result.rows[0];
}

// 指定された項目だけを更新する。対象がなければ null
export async function update(id: number, completed: boolean | null, priority: Priority | null): Promise<TodoTaskV2 | null> {
  const result = await pool.query<TodoTaskV2>(
    `UPDATE todo_tasks
        SET completed = COALESCE($1::boolean, completed),
            priority = COALESCE($2::text, priority),
            updated_at = NOW()
      WHERE id = $3 RETURNING ${COLUMNS}`,
    [completed, priority, id]
  );
  return result.rows[0] ?? null;
}
