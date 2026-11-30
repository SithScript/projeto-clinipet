/**
 * Tradução do SQL escrito para MySQL (scripts em /database e repositories) para o SQLite.
 * Os scripts MySQL continuam sendo a única fonte da verdade do banco.
 */

export type SqlValue = string | number | bigint | null;

/** Dialeto MySQL -> SQLite (DDL, DML, views e funções de data). */
export function toSqlite(sql: string): string {
  return sql
    .replace(/^\s*create database[^;]*;\s*$/gim, '')
    .replace(/^\s*use \w+;\s*$/gim, '')
    .replace(/^\s*set foreign_key_checks\s*=\s*\d;\s*$/gim, '')
    .replace(/\bdefault \(uuid\(\)\)/gi, '')
    .replace(/(\w+)\s+enum\(([^)]*)\)/gi, '$1 text check ($1 in ($2))')
    .replace(/date_add\(curdate\(\),\s*interval\s+(\d+)\s+(\w+)\)/gi, "date('now','localtime','+$1 $2')")
    .replace(/date_sub\(curdate\(\),\s*interval\s+(\d+)\s+(\w+)\)/gi, "date('now','localtime','-$1 $2')")
    .replace(/datediff\(curdate\(\),\s*(\w+)\)/gi, "CAST(julianday(date('now','localtime')) - julianday($1) AS INTEGER)")
    .replace(/curdate\(\)/gi, "date('now','localtime')")
    .replace(/\bif\(/gi, 'iif(')
    .replace(/create or replace view (\w+) as/gi, 'drop view if exists $1;\ncreate view $1 as')
    .replace(/\s+for update\b/gi, '');
}

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

function quote(name: string): string {
  if (!IDENTIFIER.test(name)) throw new Error(`Identificador SQL inválido: ${name}`);
  return `"${name}"`;
}

function bindable(value: unknown): SqlValue {
  if (value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') return value;
  throw new TypeError(`Valor não suportado como parâmetro SQL: ${typeof value}`);
}

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('Esperado um objeto de colunas para "SET ?"');
  }
  return value as Record<string, unknown>;
}

export interface PreparedStatement {
  sql: string;
  values: SqlValue[];
}

/**
 * Converte os placeholders no estilo do mysql2 para parâmetros ligados do SQLite:
 * `??` identificador · `?` valor · `INSERT ... SET ?` e `UPDATE ... SET ?` com objeto.
 */
export function prepareStatement(sql: string, params: readonly unknown[] = []): PreparedStatement {
  const translated = toSqlite(sql);
  let cursor = 0;
  const next = (): unknown => {
    if (cursor >= params.length) throw new Error('Parâmetros insuficientes para o SQL');
    return params[cursor++];
  };

  const insert = /^\s*INSERT INTO\s+(\?\?|\w+)\s+SET\s+\?\s*$/i.exec(translated);
  if (insert) {
    const table = insert[1] === '??' ? String(next()) : (insert[1] as string);
    const data = asObject(next());
    const columns = Object.keys(data);
    return {
      sql: `INSERT INTO ${quote(table)} (${columns.map(quote).join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
      values: columns.map((column) => bindable(data[column])),
    };
  }

  const values: SqlValue[] = [];
  const text = translated.replace(/\?\?|\?/g, (token) => {
    const param = next();
    if (token === '??') return quote(String(param));
    if (typeof param === 'object' && param !== null && !Array.isArray(param)) {
      const columns = Object.keys(param);
      for (const column of columns) values.push(bindable((param as Record<string, unknown>)[column]));
      return columns.map((column) => `${quote(column)} = ?`).join(', ');
    }
    values.push(bindable(param));
    return '?';
  });
  return { sql: text, values };
}
