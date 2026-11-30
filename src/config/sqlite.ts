import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Db, DbConnection } from './dbTypes.js';
import { prepareStatement, toSqlite } from './sqliteDialect.js';

const projectRoot = path.resolve(import.meta.dirname, '../..');
export const SCRIPTS_DIR = path.join(projectRoot, 'database');
export const SQLITE_SCRIPTS = ['1_ddl.sql', '2_dml.sql', '4_Consultas_avancadas.sql'];

/** Arquivo do banco local: DB_FILE, ou data/clinipet.db na raiz do projeto. ':memory:' para testes. */
export function resolveDbFile(): string {
  const configured = process.env.DB_FILE;
  if (configured === ':memory:') return configured;
  return configured ? path.resolve(configured) : path.join(projectRoot, 'data', 'clinipet.db');
}

/** Executa os scripts oficiais do MySQL (DDL, DML e views), traduzidos para o SQLite. */
export function loadScripts(db: DatabaseSync): void {
  for (const file of SQLITE_SCRIPTS) {
    db.exec(toSqlite(fs.readFileSync(path.join(SCRIPTS_DIR, file), 'utf8')));
  }
}

class Mutex {
  private tail: Promise<void> = Promise.resolve();

  acquire(): Promise<() => void> {
    let release!: () => void;
    const previous = this.tail;
    this.tail = new Promise<void>((resolve) => {
      release = resolve;
    });
    return previous.then(() => release);
  }
}

/** Traduz erros do SQLite para os códigos do MySQL que o errorHandler já conhece. */
function translateError(error: unknown, sql: string): unknown {
  const message = error instanceof Error ? error.message : String(error);
  let code: string | undefined;
  if (/UNIQUE constraint failed|PRIMARY KEY constraint failed/i.test(message)) code = 'ER_DUP_ENTRY';
  else if (/FOREIGN KEY constraint failed/i.test(message)) {
    code = /^\s*DELETE\b/i.test(sql) ? 'ER_ROW_IS_REFERENCED_2' : 'ER_NO_REFERENCED_ROW_2';
  } else if (/CHECK constraint failed/i.test(message)) code = 'ER_CHECK_CONSTRAINT_VIOLATED';
  else if (/NOT NULL constraint failed/i.test(message)) code = 'ER_BAD_NULL_ERROR';
  if (!code) return error;
  return Object.assign(new Error(message), { code, sqlMessage: message });
}

function run(db: DatabaseSync, sql: string, params: readonly unknown[]): [unknown, undefined] {
  const { sql: text, values } = prepareStatement(sql, params);
  try {
    const statement = db.prepare(text);
    if (/^\s*(SELECT|WITH|PRAGMA)\b/i.test(text)) {
      return [statement.all(...values).map((row: Record<string, unknown>) => ({ ...row })), undefined];
    }
    const info = statement.run(...values);
    return [{ affectedRows: Number(info.changes), insertId: Number(info.lastInsertRowid) }, undefined];
  } catch (error) {
    throw translateError(error, text);
  }
}

/** Abre (e, se estiver vazio, cria e popula) o banco local. Mesma interface do pool do mysql2. */
export function openSqlite(file: string = resolveDbFile()): Db {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON');
  if (file !== ':memory:') db.exec('PRAGMA journal_mode = WAL');

  const jaCriado = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'tutores'").get();
  if (!jaCriado) loadScripts(db);

  // Uma única conexão: as operações são enfileiradas para que uma transação nunca se misture com outra requisição.
  const mutex = new Mutex();

  return {
    async query<T = unknown>(sql: string, params: readonly unknown[] = []): Promise<[T, unknown]> {
      const release = await mutex.acquire();
      try {
        return run(db, sql, params) as [T, unknown];
      } finally {
        release();
      }
    },

    async getConnection(): Promise<DbConnection> {
      const release = await mutex.acquire();
      return {
        async query<T = unknown>(sql: string, params: readonly unknown[] = []): Promise<[T, unknown]> {
          return run(db, sql, params) as [T, unknown];
        },
        async beginTransaction() {
          db.exec('BEGIN');
        },
        async commit() {
          db.exec('COMMIT');
        },
        async rollback() {
          try {
            db.exec('ROLLBACK');
          } catch {
            // sem transação aberta
          }
        },
        release,
      };
    },
  };
}
