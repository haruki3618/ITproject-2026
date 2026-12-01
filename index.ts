import express, { Request, Response } from 'express';
import path from 'path';
import { pool } from './db';
import { todoPageRouter, todoRouter } from './src/apps/todo/todoRouter';
import { errorHandler as todoErrorHandler } from './src/apps/todo/todoController';
import { todoV2PageRouter, todoV2Router } from './src/apps/todo/v2/todoV2Router';
import { aiPageRouter, aiRouter } from './src/apps/ai/aiRouter';
import { aiErrorHandler } from './src/apps/ai/aiValidation';
import { aiV2PageRouter, conversationRouter } from './src/apps/ai/v2/conversationRouter';
import { demoGuard } from './src/apps/ai/v2/demoGuard';

const app = express();
const port: number = Number(process.env.PORT) || 3000;

// V2の停止判定は本文の読み取りより先に行い、停止中は全APIが503になるようにする
app.use('/api/ai/v2', demoGuard);
// AI APIの本文は16KiBまで（先に読み取るので、下の共通の express.json() は適用されない）
app.use('/api/ai', express.json({ limit: '16kb' }));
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

// TODOアプリ V2（画面 /todo/v2、API /api/todo/v2/todos）
app.use('/todo/v2', todoV2PageRouter);
app.use('/api/todo/v2/todos', todoV2Router);
app.use('/api/todo/v2/todos', todoErrorHandler);

// TODOアプリ V1（画面 /todo、API /api/todo/v1/todos）
app.use('/todo', todoPageRouter);
app.use('/api/todo/v1/todos', todoRouter);
app.use('/api/todo/v1/todos', todoErrorHandler); // JSON構文エラー等もTODO APIの共通エラー形式で返す

// AI質問アプリ V2（画面 /ai/v2/、API /api/ai/v2/conversations）
app.use('/ai/v2', aiV2PageRouter);
app.use('/api/ai/v2/conversations', conversationRouter);

// AI質問アプリ V1（画面 /ai、API /api/ai/v1/questions）
app.use('/ai', aiPageRouter);
app.use('/api/ai/v1/questions', aiRouter);
app.use('/api/ai', aiErrorHandler);

if (process.env.NODE_ENV !== 'production') {
  app.listen(port, (): void => {
    console.log(`Server started: http://localhost:${port}`);
  });
}

export default app;
