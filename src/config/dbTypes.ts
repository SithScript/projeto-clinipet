/** Contrato mínimo de acesso ao banco, igual ao do mysql2: `query` devolve `[resultado, campos]`. */
export interface Queryable {
  query<T = unknown>(sql: string, params?: readonly unknown[]): Promise<[T, unknown]>;
}

export interface DbConnection extends Queryable {
  beginTransaction(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  release(): void;
}

export interface Db extends Queryable {
  getConnection(): Promise<DbConnection>;
}
