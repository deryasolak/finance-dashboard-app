import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { AuthService, CategoryService, TransactionService } from '../services/index.js';
import { successResponse } from '../utils/response.js';

const authService = new AuthService();
const categoryService = new CategoryService();
const transactionService = new TransactionService();

// Auth Controller
export class AuthController {
  async register(req: AuthRequest, res: Response): Promise<Response> {
    const { email, name, password } = req.body;
    const result = await authService.register(email, name, password);
    return res.status(201).json(successResponse('User registered successfully', result));
  }

  async login(req: AuthRequest, res: Response): Promise<Response> {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return res.status(200).json(successResponse('Login successful', result));
  }

  async getProfile(req: AuthRequest, res: Response): Promise<Response> {
    const user = await authService.getUserProfile(req.user!.userId);
    return res.status(200).json(successResponse('Profile retrieved', user));
  }
}

// Category Controller
export class CategoryController {
  async getCategories(req: AuthRequest, res: Response): Promise<Response> {
    const categories = await categoryService.getCategories(req.user!.userId);
    return res.status(200).json(successResponse('Categories retrieved', categories));
  }

  async getCategory(req: AuthRequest, res: Response): Promise<Response> {
    const { id } = req.params;
    const category = await categoryService.getCategory(req.user!.userId, id);
    return res.status(200).json(successResponse('Category retrieved', category));
  }

  async createCategory(req: AuthRequest, res: Response): Promise<Response> {
    const { name, type, color } = req.body;
    const category = await categoryService.createCategory(
      req.user!.userId,
      name,
      type,
      color
    );
    return res.status(201).json(successResponse('Category created', category));
  }

  async updateCategory(req: AuthRequest, res: Response): Promise<Response> {
    const { id } = req.params;
    const category = await categoryService.updateCategory(
      req.user!.userId,
      id,
      req.body
    );
    return res.status(200).json(successResponse('Category updated', category));
  }

  async deleteCategory(req: AuthRequest, res: Response): Promise<Response> {
    const { id } = req.params;
    await categoryService.deleteCategory(req.user!.userId, id);
    return res.status(200).json(successResponse('Category deleted'));
  }
}

// Transaction Controller
export class TransactionController {
  async getTransactions(req: AuthRequest, res: Response): Promise<Response> {
    const transactions = await transactionService.getTransactions(
      req.user!.userId,
      {
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        categoryId: req.query.categoryId as string,
        type: req.query.type as string,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string) : undefined,
      }
    );
    return res.status(200).json(successResponse('Transactions retrieved', transactions));
  }

  async getTransaction(req: AuthRequest, res: Response): Promise<Response> {
    const { id } = req.params;
    const transaction = await transactionService.getTransaction(
      req.user!.userId,
      id
    );
    return res.status(200).json(successResponse('Transaction retrieved', transaction));
  }

  async createTransaction(req: AuthRequest, res: Response): Promise<Response> {
    const { categoryId, amount, type, description, date } = req.body;
    const transaction = await transactionService.createTransaction(
      req.user!.userId,
      categoryId,
      amount,
      type,
      description,
      date
    );
    return res.status(201).json(successResponse('Transaction created', transaction));
  }

  async updateTransaction(req: AuthRequest, res: Response): Promise<Response> {
    const { id } = req.params;
    const transaction = await transactionService.updateTransaction(
      req.user!.userId,
      id,
      req.body
    );
    return res.status(200).json(successResponse('Transaction updated', transaction));
  }

  async deleteTransaction(req: AuthRequest, res: Response): Promise<Response> {
    const { id } = req.params;
    await transactionService.deleteTransaction(req.user!.userId, id);
    return res.status(200).json(successResponse('Transaction deleted'));
  }

  async getStats(req: AuthRequest, res: Response): Promise<Response> {
    const stats = await transactionService.getStats(req.user!.userId, {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      type: req.query.type as string,
    });
    return res.status(200).json(successResponse('Statistics retrieved', stats));
  }
}
