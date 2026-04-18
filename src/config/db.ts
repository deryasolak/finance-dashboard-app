import Database from 'better-sqlite3';
import bcryptjs from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { config } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

const resolveDatabasePath = (databaseUrl: string): string => {
  if (!databaseUrl.startsWith('file:')) {
    throw new Error('DATABASE_URL must use the file: scheme for local SQLite.');
  }

  const rawPath = databaseUrl.slice(5);
  if (path.isAbsolute(rawPath)) {
    return rawPath;
  }

  return path.resolve(projectRoot, rawPath);
};

const databasePath = resolveDatabasePath(config.databaseUrl || 'file:./dev.db');

export const db = new Database(databasePath);

const now = (): string => new Date().toISOString();

const seedDatabase = async (): Promise<void> => {
  const row = db.prepare('SELECT COUNT(*) as count FROM users').get() as {
    count: number;
  };

  if (row.count > 0) {
    return;
  }

  const createdAt = now();
  const userId = uuidv4();
  const salaryCategoryId = uuidv4();
  const foodCategoryId = uuidv4();
  const transportCategoryId = uuidv4();
  const hashedPassword = await bcryptjs.hash('password123', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, name, password, createdAt, updatedAt)
    VALUES (@id, @email, @name, @password, @createdAt, @updatedAt)
  `);

  const insertCategory = db.prepare(`
    INSERT INTO categories (id, name, type, color, userId, createdAt, updatedAt)
    VALUES (@id, @name, @type, @color, @userId, @createdAt, @updatedAt)
  `);

  const insertTransaction = db.prepare(`
    INSERT INTO transactions (id, amount, description, type, date, userId, categoryId, createdAt, updatedAt)
    VALUES (@id, @amount, @description, @type, @date, @userId, @categoryId, @createdAt, @updatedAt)
  `);

  const transaction = db.transaction(() => {
    insertUser.run({
      id: userId,
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
      createdAt,
      updatedAt: createdAt,
    });

    insertCategory.run({
      id: salaryCategoryId,
      name: 'Salary',
      type: 'INCOME',
      color: '#22C55E',
      userId,
      createdAt,
      updatedAt: createdAt,
    });

    insertCategory.run({
      id: foodCategoryId,
      name: 'Food',
      type: 'EXPENSE',
      color: '#EF4444',
      userId,
      createdAt,
      updatedAt: createdAt,
    });

    insertCategory.run({
      id: transportCategoryId,
      name: 'Transport',
      type: 'EXPENSE',
      color: '#3B82F6',
      userId,
      createdAt,
      updatedAt: createdAt,
    });

    insertTransaction.run({
      id: uuidv4(),
      amount: 5000,
      description: 'Monthly salary',
      type: 'INCOME',
      date: new Date('2024-04-01').toISOString(),
      userId,
      categoryId: salaryCategoryId,
      createdAt,
      updatedAt: createdAt,
    });

    insertTransaction.run({
      id: uuidv4(),
      amount: 50,
      description: 'Lunch',
      type: 'EXPENSE',
      date: createdAt,
      userId,
      categoryId: foodCategoryId,
      createdAt,
      updatedAt: createdAt,
    });

    insertTransaction.run({
      id: uuidv4(),
      amount: 25,
      description: 'Bus fare',
      type: 'EXPENSE',
      date: createdAt,
      userId,
      categoryId: transportCategoryId,
      createdAt,
      updatedAt: createdAt,
    });
  });

  transaction();
  console.log('SQLite database initialized with sample data');
};

export const initDatabase = async (): Promise<void> => {
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      color TEXT,
      userId TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      UNIQUE(userId, name),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      amount REAL NOT NULL,
      description TEXT,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      userId TEXT NOT NULL,
      categoryId TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_categories_userId ON categories(userId);
    CREATE INDEX IF NOT EXISTS idx_transactions_userId ON transactions(userId);
    CREATE INDEX IF NOT EXISTS idx_transactions_categoryId ON transactions(categoryId);
    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
  `);

  await seedDatabase();
};

export const closeDatabase = (): void => {
  db.close();
};
