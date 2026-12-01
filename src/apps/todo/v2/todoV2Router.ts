import { Router } from 'express';
import * as controller from './todoV2Controller';
import { remove } from '../todoController';

// 画面: /todo/v2
export const todoV2PageRouter = Router();
todoV2PageRouter.get('/', (_req, res): void => {
  res.render('todo/v2/index');
});

// API: /api/todo/v2/todos（削除はV1と同じ処理）
export const todoV2Router = Router();
todoV2Router.get('/', controller.list);
todoV2Router.post('/', controller.create);
todoV2Router.patch('/:id', controller.update);
todoV2Router.delete('/:id', remove);
