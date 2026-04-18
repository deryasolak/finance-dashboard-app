import {
  UserRepository,
  CategoryRepository,
  TransactionRepository,
} from '../repositories/index.js';
import { PasswordService } from '../utils/password.js';
import { JwtService } from '../utils/jwt.js';
import {
  AuthenticationError,
  ConflictError,
  NotFoundError,
} from '../utils/errors.js';

const userRepository = new UserRepository();
const categoryRepository = new CategoryRepository();
const transactionRepository = new TransactionRepository();

// Auth Service
export class AuthService {
  async register(email: string, name: string, password: string) {
    // Check if user already exists
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const hashedPassword = await PasswordService.hash(password);

    // Create user
    const user = await userRepository.create({
      email,
      name,
      password: hashedPassword,
    });

    // Generate token
    const token = JwtService.sign({
      userId: user.id,
      email: user.email,
    });

    return { user, token };
  }

  async login(email: string, password: string) {
    // Find user
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await PasswordService.compare(
      password,
      user.password
    );
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Generate token
    const token = JwtService.sign({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      token,
    };
  }

  async getUserProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }
}

// Category Service
export class CategoryService {
  async getCategories(userId: string) {
    return categoryRepository.findByUserId(userId);
  }

  async getCategory(userId: string, categoryId: string) {
    const category = await categoryRepository.findById(categoryId);
    if (!category || category.userId !== userId) {
      throw new NotFoundError('Category not found');
    }
    return category;
  }

  async createCategory(
    userId: string,
    name: string,
    type: string,
    color?: string
  ) {
    const existing = (await categoryRepository.findByUserId(userId)).find(
      (category) => category.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      throw new ConflictError('Category name already exists');
    }

    return categoryRepository.create({
      userId,
      name,
      type,
      color,
    });
  }

  async updateCategory(
    userId: string,
    categoryId: string,
    data: { name?: string; type?: string; color?: string }
  ) {
    const category = await categoryRepository.findById(categoryId);
    if (!category || category.userId !== userId) {
      throw new NotFoundError('Category not found');
    }

    if (data.name) {
      const existing = (await categoryRepository.findByUserId(userId)).find(
        (item) =>
          item.id !== categoryId &&
          item.name.toLowerCase() === data.name?.toLowerCase()
      );
      if (existing) {
        throw new ConflictError('Category name already exists');
      }
    }

    return categoryRepository.update(categoryId, data);
  }

  async deleteCategory(userId: string, categoryId: string) {
    const category = await categoryRepository.findById(categoryId);
    if (!category || category.userId !== userId) {
      throw new NotFoundError('Category not found');
    }

    const hasTransactions = await categoryRepository.hasTransactions(categoryId);
    if (hasTransactions) {
      throw new ConflictError(
        'This category has transactions. Move or delete those transactions first.'
      );
    }

    return categoryRepository.delete(categoryId);
  }
}

// Transaction Service
export class TransactionService {
  async getTransactions(
    userId: string,
    filters?: {
      startDate?: string;
      endDate?: string;
      categoryId?: string;
      type?: string;
      limit?: number;
      offset?: number;
    }
  ) {
    const parsedFilters = {
      startDate: filters?.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters?.endDate ? new Date(filters.endDate) : undefined,
      categoryId: filters?.categoryId,
      type: filters?.type,
      limit: filters?.limit || 200,
      offset: filters?.offset || 0,
    };

    return transactionRepository.findByUserId(userId, parsedFilters);
  }

  async getTransaction(userId: string, transactionId: string) {
    const transaction = await transactionRepository.findById(transactionId);
    if (!transaction || transaction.userId !== userId) {
      throw new NotFoundError('Transaction not found');
    }
    return transaction;
  }

  async createTransaction(
    userId: string,
    categoryId: string,
    amount: number,
    type: string,
    description?: string,
    date?: string
  ) {
    // Verify category exists and belongs to user
    const category = await categoryRepository.findById(categoryId);
    if (!category || category.userId !== userId) {
      throw new NotFoundError('Category not found');
    }

    return transactionRepository.create({
      userId,
      categoryId,
      amount,
      type,
      description,
      date: date ? new Date(date) : undefined,
    });
  }

  async updateTransaction(
    userId: string,
    transactionId: string,
    data: {
      amount?: number;
      type?: string;
      description?: string;
      categoryId?: string;
      date?: string;
    }
  ) {
    const transaction = await transactionRepository.findById(transactionId);
    if (!transaction || transaction.userId !== userId) {
      throw new NotFoundError('Transaction not found');
    }

    // Verify category if updating
    if (data.categoryId) {
      const category = await categoryRepository.findById(data.categoryId);
      if (!category || category.userId !== userId) {
        throw new NotFoundError('Category not found');
      }
    }

    const updateData = {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
    };

    return transactionRepository.update(transactionId, updateData);
  }

  async deleteTransaction(userId: string, transactionId: string) {
    const transaction = await transactionRepository.findById(transactionId);
    if (!transaction || transaction.userId !== userId) {
      throw new NotFoundError('Transaction not found');
    }
    return transactionRepository.delete(transactionId);
  }

  async getStats(
    userId: string,
    filters?: {
      startDate?: string;
      endDate?: string;
      type?: string;
    }
  ) {
    const parsedFilters = {
      startDate: filters?.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters?.endDate ? new Date(filters.endDate) : undefined,
      type: filters?.type,
    };

    return transactionRepository.aggregate(userId, parsedFilters);
  }
}
