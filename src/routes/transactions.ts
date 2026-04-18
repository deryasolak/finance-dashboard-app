import { Router } from 'express';
import { TransactionController } from '../controllers/index.js';
import { transactionValidators } from '../validators/index.js';
import { validationMiddleware } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
const transactionController = new TransactionController();

router.get(
  '/',
  transactionValidators.queryFilters,
  validationMiddleware,
  asyncHandler((req, res) => transactionController.getTransactions(req, res))
);

router.get(
  '/stats',
  asyncHandler((req, res) => transactionController.getStats(req, res))
);

router.get(
  '/:id',
  transactionValidators.getId,
  validationMiddleware,
  asyncHandler((req, res) => transactionController.getTransaction(req, res))
);

router.post(
  '/',
  transactionValidators.create,
  validationMiddleware,
  asyncHandler((req, res) => transactionController.createTransaction(req, res))
);

router.put(
  '/:id',
  transactionValidators.getId,
  transactionValidators.update,
  validationMiddleware,
  asyncHandler((req, res) => transactionController.updateTransaction(req, res))
);

router.delete(
  '/:id',
  transactionValidators.getId,
  validationMiddleware,
  asyncHandler((req, res) => transactionController.deleteTransaction(req, res))
);

export default router;
