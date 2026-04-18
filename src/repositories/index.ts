import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db.js';

interface UserRow {
  id: string;
  email: string;
  name: string;
  password: string;
  createdAt: string;
  updatedAt: string;
}

interface UserPublicRow {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface CategoryRow {
  id: string;
  name: string;
  type: string;
  color: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface TransactionRow {
  id: string;
  amount: number;
  description: string | null;
  type: string;
  date: string;
  userId: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

type TransactionWithCategory = TransactionRow & {
  category: CategoryRow;
};

const now = (): string => new Date().toISOString();

const mapTransactionWithCategory = (row: Record<string, unknown>): TransactionWithCategory => ({
  id: row.id as string,
  amount: row.amount as number,
  description: (row.description as string | null) ?? null,
  type: row.type as string,
  date: row.date as string,
  userId: row.userId as string,
  categoryId: row.categoryId as string,
  createdAt: row.createdAt as string,
  updatedAt: row.updatedAt as string,
  category: {
    id: row.category_id as string,
    name: row.category_name as string,
    type: row.category_type as string,
    color: (row.category_color as string | null) ?? null,
    userId: row.category_userId as string,
    createdAt: row.category_createdAt as string,
    updatedAt: row.category_updatedAt as string,
  },
});

// User Repository
export class UserRepository {
  async findById(id: string): Promise<UserPublicRow | null> {
    const row = db
      .prepare(
        `SELECT id, email, name, createdAt, updatedAt
         FROM users
         WHERE id = ?`
      )
      .get(id) as UserPublicRow | undefined;

    return row ?? null;
  }

  async findByEmail(email: string): Promise<UserRow | null> {
    const row = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as UserRow | undefined;

    return row ?? null;
  }

  async create(data: { email: string; name: string; password: string }): Promise<UserPublicRow> {
    const id = uuidv4();
    const timestamp = now();

    db.prepare(
      `INSERT INTO users (id, email, name, password, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, data.email, data.name, data.password, timestamp, timestamp);

    return {
      id,
      email: data.email,
      name: data.name,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }

  async update(id: string, data: { name?: string; email?: string }): Promise<UserPublicRow> {
    const existing = await this.findByEmail(
      (db.prepare('SELECT email FROM users WHERE id = ?').get(id) as { email: string } | undefined)
        ?.email ?? ''
    );

    if (!existing) {
      throw new Error('User not found');
    }

    const nextEmail = data.email ?? existing.email;
    const nextName = data.name ?? existing.name;
    const updatedAt = now();

    db.prepare(
      `UPDATE users
       SET email = ?, name = ?, updatedAt = ?
       WHERE id = ?`
    ).run(nextEmail, nextName, updatedAt, id);

    return {
      id,
      email: nextEmail,
      name: nextName,
      createdAt: existing.createdAt,
      updatedAt,
    };
  }
}

// Category Repository
export class CategoryRepository {
  async findById(id: string): Promise<CategoryRow | null> {
    const row = db
      .prepare('SELECT * FROM categories WHERE id = ?')
      .get(id) as CategoryRow | undefined;

    return row ?? null;
  }

  async findByUserId(userId: string): Promise<CategoryRow[]> {
    return db
      .prepare('SELECT * FROM categories WHERE userId = ? ORDER BY createdAt DESC')
      .all(userId) as CategoryRow[];
  }

  async hasTransactions(id: string): Promise<boolean> {
    const row = db
      .prepare('SELECT COUNT(*) as count FROM transactions WHERE categoryId = ?')
      .get(id) as { count: number };

    return row.count > 0;
  }

  async create(data: {
    userId: string;
    name: string;
    type: string;
    color?: string;
  }): Promise<CategoryRow> {
    const id = uuidv4();
    const timestamp = now();
    const color = data.color ?? '#6C63FF';

    db.prepare(
      `INSERT INTO categories (id, name, type, color, userId, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, data.name, data.type, color, data.userId, timestamp, timestamp);

    return {
      id,
      name: data.name,
      type: data.type,
      color,
      userId: data.userId,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }

  async update(
    id: string,
    data: { name?: string; type?: string; color?: string }
  ): Promise<CategoryRow> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Category not found');
    }

    const updated: CategoryRow = {
      ...existing,
      name: data.name ?? existing.name,
      type: data.type ?? existing.type,
      color: data.color ?? existing.color,
      updatedAt: now(),
    };

    db.prepare(
      `UPDATE categories
       SET name = ?, type = ?, color = ?, updatedAt = ?
       WHERE id = ?`
    ).run(updated.name, updated.type, updated.color, updated.updatedAt, id);

    return updated;
  }

  async delete(id: string): Promise<CategoryRow> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Category not found');
    }

    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    return existing;
  }
}

// Transaction Repository
export class TransactionRepository {
  async findById(id: string): Promise<TransactionWithCategory | null> {
    const row = db
      .prepare(
        `SELECT
           t.*,
           c.id as category_id,
           c.name as category_name,
           c.type as category_type,
           c.color as category_color,
           c.userId as category_userId,
           c.createdAt as category_createdAt,
           c.updatedAt as category_updatedAt
         FROM transactions t
         JOIN categories c ON c.id = t.categoryId
         WHERE t.id = ?`
      )
      .get(id) as Record<string, unknown> | undefined;

    return row ? mapTransactionWithCategory(row) : null;
  }

  async findByUserId(
    userId: string,
    filters?: {
      startDate?: Date;
      endDate?: Date;
      categoryId?: string;
      type?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<TransactionWithCategory[]> {
    const conditions: string[] = ['t.userId = ?'];
    const values: Array<string | number> = [userId];

    if (filters?.startDate) {
      conditions.push('t.date >= ?');
      values.push(filters.startDate.toISOString());
    }

    if (filters?.endDate) {
      conditions.push('t.date <= ?');
      values.push(filters.endDate.toISOString());
    }

    if (filters?.categoryId) {
      conditions.push('t.categoryId = ?');
      values.push(filters.categoryId);
    }

    if (filters?.type) {
      conditions.push('t.type = ?');
      values.push(filters.type);
    }

    values.push(filters?.limit ?? 50);
    values.push(filters?.offset ?? 0);

    const rows = db
      .prepare(
        `SELECT
           t.*,
           c.id as category_id,
           c.name as category_name,
           c.type as category_type,
           c.color as category_color,
           c.userId as category_userId,
           c.createdAt as category_createdAt,
           c.updatedAt as category_updatedAt
         FROM transactions t
         JOIN categories c ON c.id = t.categoryId
         WHERE ${conditions.join(' AND ')}
         ORDER BY t.date DESC
         LIMIT ? OFFSET ?`
      )
      .all(...values) as Record<string, unknown>[];

    return rows.map(mapTransactionWithCategory);
  }

  async create(data: {
    userId: string;
    categoryId: string;
    amount: number;
    type: string;
    description?: string;
    date?: Date;
  }): Promise<TransactionWithCategory> {
    const id = uuidv4();
    const timestamp = now();
    const transactionDate = data.date?.toISOString() ?? timestamp;

    db.prepare(
      `INSERT INTO transactions (id, amount, description, type, date, userId, categoryId, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      data.amount,
      data.description ?? null,
      data.type,
      transactionDate,
      data.userId,
      data.categoryId,
      timestamp,
      timestamp
    );

    const created = await this.findById(id);
    if (!created) {
      throw new Error('Transaction could not be created');
    }

    return created;
  }

  async update(
    id: string,
    data: {
      amount?: number;
      type?: string;
      description?: string;
      categoryId?: string;
      date?: Date;
    }
  ): Promise<TransactionWithCategory> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Transaction not found');
    }

    const updatedAt = now();

    db.prepare(
      `UPDATE transactions
       SET amount = ?, type = ?, description = ?, categoryId = ?, date = ?, updatedAt = ?
       WHERE id = ?`
    ).run(
      data.amount ?? existing.amount,
      data.type ?? existing.type,
      data.description ?? existing.description,
      data.categoryId ?? existing.categoryId,
      data.date?.toISOString() ?? existing.date,
      updatedAt,
      id
    );

    const updated = await this.findById(id);
    if (!updated) {
      throw new Error('Transaction not found');
    }

    return updated;
  }

  async delete(id: string): Promise<TransactionWithCategory> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Transaction not found');
    }

    db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    return existing;
  }

  async aggregate(
    userId: string,
    filters?: {
      startDate?: Date;
      endDate?: Date;
      type?: string;
    }
  ): Promise<{ _sum: { amount: number | null }; _count: number }> {
    const conditions: string[] = ['userId = ?'];
    const values: string[] = [userId];

    if (filters?.startDate) {
      conditions.push('date >= ?');
      values.push(filters.startDate.toISOString());
    }

    if (filters?.endDate) {
      conditions.push('date <= ?');
      values.push(filters.endDate.toISOString());
    }

    if (filters?.type) {
      conditions.push('type = ?');
      values.push(filters.type);
    }

    const row = db
      .prepare(
        `SELECT
           COUNT(*) as count,
           COALESCE(SUM(amount), 0) as total
         FROM transactions
         WHERE ${conditions.join(' AND ')}`
      )
      .get(...values) as { count: number; total: number };

    return {
      _sum: {
        amount: row.total,
      },
      _count: row.count,
    };
  }
}
