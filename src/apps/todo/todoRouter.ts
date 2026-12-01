import { Router } from 'express';
import * as todoController from './todoController';

// 画面: /todo
export const todoPageRouter = Router();
todoPageRouter.get('/', (_req, res): void => {
  res.render('todo/index');
});

// API: /api/todo/v1/todos （index.tsでこのパスに登録する）
export const todoRouter = Router();
todoRouter.get('/', todoController.list);
todoRouter.post('/', todoController.create);
todoRouter.patch('/:id', todoController.updateCompleted);
todoRouter.delete('/:id', todoController.remove);
