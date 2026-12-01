import { Router } from 'express';
import * as controller from './conversationController';

// 画面: /ai/v2/
export const aiV2PageRouter = Router();
aiV2PageRouter.get('/', (_req, res): void => {
  res.render('ai/v2/index');
});

// API: /api/ai/v2/conversations
export const conversationRouter = Router();
conversationRouter.get('/', controller.list);
conversationRouter.post('/', controller.create);
conversationRouter.get('/:id/turns', controller.listTurns);
conversationRouter.post('/:id/turns', controller.createTurn);
