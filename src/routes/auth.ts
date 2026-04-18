import { Router } from 'express';
import { AuthController } from '../controllers/index.js';
import { authValidators } from '../validators/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { validationMiddleware } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
const authController = new AuthController();

router.post(
  '/register',
  authValidators.register,
  validationMiddleware,
  asyncHandler((req, res) => authController.register(req, res))
);

router.post(
  '/login',
  authValidators.login,
  validationMiddleware,
  asyncHandler((req, res) => authController.login(req, res))
);

router.get(
  '/profile',
  authMiddleware,
  asyncHandler((req, res) => authController.getProfile(req, res))
);

export default router;
