import express, { Request, Response } from 'express';
import path from 'path';
import { pool } from './db';
import { todoPageRouter, todoRouter } from './src/apps/todo/todoRouter';
import { errorHandler as todoErrorHandler } from './src/apps/todo/todoController';

const app = express();
const port: number = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// redirect:false … public/todo/ フォルダがあっても /todo を /todo/ へ転送せず、下のルートで処理する
app.use(express.static(path.join(process.cwd(), 'public'), { redirect: false }));
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

// トップページ（第2回までのページ。TODOへのリンクを置く）
app.get('/', (_req: Request, res: Response): void => {
  res.render('index');
});

// DB接続確認エンドポイント
app.get('/api/db-check', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT 1 AS connection_test');
    if (result.rows[0]?.connection_test !== 1) {
      res.status(503).json({ status: 'error', database: 'unavailable' });
      return;
    }
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('DB接続確認に失敗しました', error);
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

// TODOアプリ V1（画面 /todo、API /api/todo/v1/todos）
app.use('/todo', todoPageRouter);
app.use('/api/todo/v1/todos', todoRouter);
app.use('/api/todo/v1/todos', todoErrorHandler); // JSON構文エラー等もTODO APIの共通エラー形式で返す

if (process.env.NODE_ENV !== 'production') {
  app.listen(port, (): void => {
    console.log(`Server started: http://localhost:${port}`);
  });
}

export default app;
