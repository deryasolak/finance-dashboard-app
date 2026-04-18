import { body, param, query } from 'express-validator';

export const authValidators = {
  register: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Invalid email address'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      ),
    body('name').trim().notEmpty().withMessage('Name is required'),
  ],
  login: [
    body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
};

export const categoryValidators = {
  create: [
    body('name').trim().notEmpty().withMessage('Category name is required'),
    body('type')
      .isIn(['INCOME', 'EXPENSE'])
      .withMessage('Type must be INCOME or EXPENSE'),
    body('color')
      .optional()
      .matches(/^#[0-9A-F]{6}$/i)
      .withMessage('Invalid color format'),
  ],
  update: [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Category name cannot be empty'),
    body('type')
      .optional()
      .isIn(['INCOME', 'EXPENSE'])
      .withMessage('Type must be INCOME or EXPENSE'),
    body('color')
      .optional()
      .matches(/^#[0-9A-F]{6}$/i)
      .withMessage('Invalid color format'),
  ],
  getId: [param('id').isUUID().withMessage('Invalid category ID')],
};

export const transactionValidators = {
  create: [
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be greater than 0'),
    body('description').optional().trim(),
    body('type')
      .isIn(['INCOME', 'EXPENSE'])
      .withMessage('Type must be INCOME or EXPENSE'),
    body('categoryId')
      .isUUID()
      .withMessage('Invalid category ID'),
    body('date').optional().isISO8601().withMessage('Invalid date format'),
  ],
  update: [
    body('amount')
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be greater than 0'),
    body('description').optional().trim(),
    body('type')
      .optional()
      .isIn(['INCOME', 'EXPENSE'])
      .withMessage('Type must be INCOME or EXPENSE'),
    body('categoryId')
      .optional()
      .isUUID()
      .withMessage('Invalid category ID'),
    body('date').optional().isISO8601().withMessage('Invalid date format'),
  ],
  getId: [param('id').isUUID().withMessage('Invalid transaction ID')],
  queryFilters: [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid start date format'),
    query('endDate').optional().isISO8601().withMessage('Invalid end date format'),
    query('categoryId')
      .optional()
      .isUUID()
      .withMessage('Invalid category ID'),
    query('type')
      .optional()
      .isIn(['INCOME', 'EXPENSE'])
      .withMessage('Type must be INCOME or EXPENSE'),
    query('limit').optional().isInt({ min: 1, max: 500 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt(),
  ],
};
