import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (request, response) => {
  void request;
  response.status(200).json({
    success: true,
    message: 'Smart API Dependency Impact Analyzer API is available.',
  });
});
