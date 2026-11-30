import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../config/dbTypes.js';
import { openSqlite } from '../config/sqlite.js';
import { prepareStatement, toSqlite } from '../config/sqliteDialect.js';

// Banco local de verdade (SQLite em memória), populado pelos mesmos scripts do MySQL em /database.
let db: Db;
const rows = async <T>(sql: string, params: unknown[] = []) => (await db.query<T[]>(sql, params))[0];
const errorCode = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return null;
  } catch (error) {
    return (error as { code?: string }).code ?? null;
  }
};

beforeEach(() => {
  db = openSqlite(':memory:');
});

describe('banco local (SQLite) a partir dos scripts MySQL', () => {
  it('toSqlite traduz UUID padrão, ENUM, funções de data e views do MySQL', () => {
    const out = toSqlite(
      "id char(36) primary key default (uuid()),\n tipo enum('a','b') not null,\n x date_add(curdate(), interval 30 day),\n create or replace view v as select 1;",
    );
    expect(out).not.toMatch(/uuid\(\)/i);
    expect(out).toContain("tipo text check (tipo in ('a','b'))");
    expect(out).toContain("date('now','localtime','+30 day')");
    expect(out).toContain('drop view if exists v;');
  });

  it('prepareStatement expande INSERT/UPDATE ... SET ?, identificadores e booleanos', () => {
    const insert = prepareStatement('INSERT INTO ?? SET ?', ['pet_tutores', { pet_id: 'p', responsavel_financeiro: true }]);
    expect(insert.sql).toBe('INSERT INTO "pet_tutores" ("pet_id", "responsavel_financeiro") VALUES (?, ?)');
    expect(insert.values).toEqual(['p', 1]);

    const update = prepareStatement('UPDATE ?? SET ? WHERE id = ? FOR UPDATE', ['pets', { nome: 'Thor', peso: 30 }, 'x']);
    expect(update.sql).toBe('UPDATE "pets" SET "nome" = ?, "peso" = ? WHERE id = ?');
    expect(update.values).toEqual(['Thor', 30, 'x']);

    expect(() => prepareStatement('SELECT * FROM ??', ['pets; DROP TABLE pets'])).toThrow(/Identificador/);
  });

  it('cria e popula o banco com a massa de dados mínima do desafio', async () => {
    const minimos: Record<string, number> = {
      tutores: 8, pets: 12, especies: 3, racas: 6, veterinarios: 4, consultas: 15, procedimentos: 8,
      prescricoes: 12, aplicacoes_vacinas: 8, estoques: 10, contas: 10,
    };
    for (const [tabela, minimo] of Object.entries(minimos)) {
      const [{ n }] = await rows<{ n: number }>(`SELECT COUNT(*) AS n FROM ${tabela}`) as [{ n: number }];
      expect(n, tabela).toBeGreaterThanOrEqual(minimo);
    }
    const [{ n: cirurgias }] = await rows<{ n: number }>("SELECT COUNT(*) AS n FROM cirurgias_internacoes WHERE tipo = 'cirurgia'") as [{ n: number }];
    expect(cirurgias).toBeGreaterThanOrEqual(3);
  });

  it('a integridade do banco continua valendo: duplicado, FK e CHECK do ENUM', async () => {
    const tutor = { id: 'x1', nome: 'Dup', cpf: '111.222.333-44', telefone: '(41) 90000-0000', email: null };
    expect(await errorCode(db.query('INSERT INTO tutores SET ?', [tutor]))).toBe('ER_DUP_ENTRY');
    expect(await errorCode(db.query('DELETE FROM pets WHERE id = ?', ['00000006-0000-4000-8000-000000000001']))).toBe('ER_ROW_IS_REFERENCED_2');
    expect(await errorCode(db.query('INSERT INTO racas SET ?', [{ id: 'r9', nome: 'X', especie_id: 'inexistente' }]))).toBe('ER_NO_REFERENCED_ROW_2');
    const estoque = { id: 'e9', nome_item: 'X', tipo: 'invalido', quantidade: 1, quantidade_minima: 1, validade: '2030-01-01' };
    expect(await errorCode(db.query('INSERT INTO estoques SET ?', [estoque]))).toBe('ER_CHECK_CONSTRAINT_VIOLATED');
  });

  it('transações: rollback desfaz as escritas', async () => {
    const conn = await db.getConnection();
    await conn.beginTransaction();
    await conn.query('INSERT INTO especies SET ?', [{ id: 'tmp', nome: 'Temporária' }]);
    await conn.rollback();
    conn.release();
    const [{ n }] = await rows<{ n: number }>('SELECT COUNT(*) AS n FROM especies') as [{ n: number }];
    expect(n).toBe(3);
  });

  it('as views das perguntas 1 e 3 funcionam, com datas relativas a hoje', async () => {
    expect(await rows('SELECT * FROM vw_historico_atendimentos_pets')).toHaveLength(24);
    expect(await rows('SELECT * FROM vw_vacinas_proximas_vencer')).toHaveLength(3);
  });
});
