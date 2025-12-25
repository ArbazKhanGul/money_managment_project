// SQLite Database Manager
// Using op-sqlite for maximum performance on React Native

import { open, type DB } from '@op-engineering/op-sqlite';
import { DATABASE_NAME, CREATE_TABLES, SEED_CATEGORIES } from './schema';

let db: DB | null = null;

// Initialize database connection
export const initDatabase = async (): Promise<DB> => {
  if (db) return db;

  try {
    db = open({ name: DATABASE_NAME });

    // Enable foreign keys
    db.execute('PRAGMA foreign_keys = ON;');

    // Create tables
    const statements = CREATE_TABLES.split(';').filter(s => s.trim());
    for (const statement of statements) {
      if (statement.trim()) {
        db.execute(statement + ';');
      }
    }

    // Seed default categories
    const seedStatements = SEED_CATEGORIES.split(';').filter(s => s.trim());
    for (const statement of seedStatements) {
      if (statement.trim()) {
        db.execute(statement + ';');
      }
    }

    console.log('✅ Database initialized successfully');
    return db;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
};

// Get database instance
export const getDatabase = (): DB => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
};

// Close database connection
export const closeDatabase = (): void => {
  if (db) {
    db.close();
    db = null;
  }
};

// Transaction helper
export const runTransaction = async <T>(
  callback: (db: DB) => T,
): Promise<T> => {
  const database = getDatabase();
  database.execute('BEGIN TRANSACTION;');
  try {
    const result = callback(database);
    database.execute('COMMIT;');
    return result;
  } catch (error) {
    database.execute('ROLLBACK;');
    throw error;
  }
};

// Generic query helpers
export const query = <T>(sql: string, params: any[] = []): T[] => {
  const database = getDatabase();
  const result = database.execute(sql, params);
  return (result.rows?._array || []) as T[];
};

export const queryFirst = <T>(sql: string, params: any[] = []): T | null => {
  const results = query<T>(sql, params);
  return results[0] || null;
};

export const execute = (sql: string, params: any[] = []): number => {
  const database = getDatabase();
  const result = database.execute(sql, params);
  return result.rowsAffected || 0;
};

export const insert = (table: string, data: Record<string, any>): string => {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const placeholders = keys.map(() => '?').join(', ');

  const sql = `INSERT INTO ${table} (${keys.join(
    ', ',
  )}) VALUES (${placeholders})`;
  execute(sql, values);

  return data.id;
};

export const update = (
  table: string,
  data: Record<string, any>,
  whereClause: string,
  whereParams: any[] = [],
): number => {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const setClause = keys.map(key => `${key} = ?`).join(', ');

  const sql = `UPDATE ${table} SET ${setClause} WHERE ${whereClause}`;
  return execute(sql, [...values, ...whereParams]);
};

export const remove = (
  table: string,
  whereClause: string,
  whereParams: any[] = [],
): number => {
  const sql = `DELETE FROM ${table} WHERE ${whereClause}`;
  return execute(sql, whereParams);
};

// UUID generator for local IDs
export const generateId = (): string => {
  return (
    'local_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
  );
};
