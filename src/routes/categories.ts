import { Router } from 'express';
import { CategoryController } from '../controllers/index.js';
import { categoryValidators } from '../validators/index.js';
import { validationMiddleware } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
const categoryController = new CategoryController();

router.get(
  '/',
  asyncHandler((req, res) => categoryController.getCategories(req, res))
);

router.get(
  '/:id',
  categoryValidators.getId,
  validationMiddleware,
  asyncHandler((req, res) => categoryController.getCategory(req, res))
);

router.post(
  '/',
  categoryValidators.create,
  validationMiddleware,
  asyncHandler((req, res) => categoryController.createCategory(req, res))
);

router.put(
  '/:id',
  categoryValidators.getId,
  categoryValidators.update,
  validationMiddleware,
  asyncHandler((req, res) => categoryController.updateCategory(req, res))
);

router.delete(
  '/:id',
  categoryValidators.getId,
  validationMiddleware,
  asyncHandler((req, res) => categoryController.deleteCategory(req, res))
);

export default router;
