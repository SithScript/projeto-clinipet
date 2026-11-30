import type { Db, DbConnection } from './dbTypes.js';

export type { Db, DbConnection } from './dbTypes.js';

/**
 * Banco de dados da aplicação:
 *  - DB_DRIVER=sqlite (padrão): banco local embutido no projeto (arquivo data/clinipet.db), criado e
 *    populado automaticamente a partir dos scripts de /database. Não exige instalar nada.
 *  - DB_DRIVER=mysql: servidor MySQL (o banco "oficial" do projeto), configurado pelas variáveis DB_*.
 */
export const driver: 'sqlite' | 'mysql' = process.env.DB_DRIVER === 'mysql' ? 'mysql' : 'sqlite';

async function openDatabase(): Promise<Db> {
  if (driver === 'mysql') {
    const { createPool } = await import('mysql2/promise');
    return createPool({
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USER ?? 'root',
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_NAME ?? 'clinipet',
      waitForConnections: true,
      connectionLimit: 10,
      dateStrings: true, // DATE/DATETIME chegam como texto ('2026-01-10'), sem conversão de fuso
      decimalNumbers: true, // DECIMAL chega como number
    }) as unknown as Db;
  }
  const { openSqlite } = await import('./sqlite.js');
  return openSqlite();
}

export const pool: Db = await openDatabase();

/** Executa `fn` em uma transação: commit se concluir, rollback se lançar erro. */
export async function withTransaction<T>(fn: (conn: DbConnection) => Promise<T>): Promise<T> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
