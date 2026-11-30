import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/database.js';
import type { Queryable } from '../config/dbTypes.js';

/**
 * Acesso ao banco com SQL puro e placeholders (`?` valor, `??` identificador).
 * Cada repository concreto só informa a tabela, a ordenação, os filtros e como montar o model.
 */
export abstract class BaseRepository<T extends { readonly id: string; toJSON(): object }> {
  protected abstract readonly table: string;
  protected abstract readonly orderBy: string;
  protected readonly filterColumns: readonly string[] = [];
  protected readonly searchColumns: readonly string[] = [];

  protected abstract fromRow(row: RowDataPacket): T;

  async findAll(filters: Record<string, string> = {}): Promise<T[]> {
    const where: string[] = [];
    const params: unknown[] = [this.table];
    for (const column of this.filterColumns) {
      const value = filters[column];
      if (value !== undefined && value !== '') {
        where.push('?? = ?');
        params.push(column, value);
      }
    }
    params.push(this.orderBy);
    const sql = `SELECT * FROM ??${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY ??`;
    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    return rows.map((row) => this.fromRow(row));
  }

  async findById(id: string, db: Queryable = pool): Promise<T | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM ?? WHERE id = ?', [this.table, id]);
    const row = rows[0];
    return row ? this.fromRow(row) : null;
  }

  /** Pesquisa por palavra-chave (LIKE) nas colunas de texto do repository. */
  async search(keyword: string): Promise<T[]> {
    if (this.searchColumns.length === 0) return [];
    const pattern = `%${keyword.replace(/[!%_]/g, '!$&')}%`; // '!' escapa % e _ (funciona no MySQL e no SQLite)
    const params: unknown[] = [this.table];
    const conditions = this.searchColumns.map((column) => {
      params.push(column, pattern);
      return "?? LIKE ? ESCAPE '!'";
    });
    params.push(this.orderBy);
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM ?? WHERE ${conditions.join(' OR ')} ORDER BY ??`,
      params,
    );
    return rows.map((row) => this.fromRow(row));
  }

  async insert(entity: T): Promise<void> {
    await pool.query('INSERT INTO ?? SET ?', [this.table, entity.toJSON()]);
  }

  async update(entity: T): Promise<void> {
    const { id: _id, ...data } = entity.toJSON() as Record<string, unknown>;
    await pool.query('UPDATE ?? SET ? WHERE id = ?', [this.table, data, entity.id]);
  }

  /** @returns true se existia e foi removido. */
  async delete(id: string): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM ?? WHERE id = ?', [this.table, id]);
    return result.affectedRows > 0;
  }
}
