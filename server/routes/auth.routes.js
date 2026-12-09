import { Router } from 'express';
import { AuthController } from '../controllers/AuthController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateLogin, validateRegistration } from '../middleware/validateAuthRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authRouter = Router();

authRouter.post('/register', validateRegistration, asyncHandler(AuthController.register));
authRouter.post('/login', validateLogin, asyncHandler(AuthController.login));
authRouter.post('/logout', authenticate, asyncHandler(AuthController.logout));
authRouter.get('/me', authenticate, asyncHandler(AuthController.getCurrentUser));
authRouter.patch(
  '/profile',
  authenticate,
  asyncHandler(AuthController.updateProfile)
);

authRouter.patch(
  '/password',
  authenticate,
  asyncHandler(AuthController.changePassword)
);