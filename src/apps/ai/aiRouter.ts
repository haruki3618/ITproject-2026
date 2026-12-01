import { Router } from 'express';
import * as aiController from './aiController';

// 画面: /ai
export const aiPageRouter = Router();
aiPageRouter.get('/', (_req, res): void => {
  res.render('ai/index');
});

// API: /api/ai/v1/questions
export const aiRouter = Router();
aiRouter.get('/', aiController.list);
aiRouter.post('/', aiController.ask);
