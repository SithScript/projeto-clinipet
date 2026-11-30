import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// O banco é simulado: os testes validam HTTP, validação, regras e tratamento de erros sem precisar de MySQL.
vi.mock('../config/database.js', () => {
  const pool = { query: vi.fn() };
  return {
    pool,
    withTransaction: vi.fn(async (fn: (conn: unknown) => Promise<unknown>) => fn(pool)),
  };
});

import { app } from '../app.js';
import { pool } from '../config/database.js';

const query = vi.mocked(pool.query);
const ok = (rows: unknown[]) => [rows, []] as never; // SELECT -> [rows, fields]
const written = () => [{ affectedRows: 1 }, []] as never; // INSERT/UPDATE/DELETE -> [header, fields]

const ID = '00000001-0000-4000-8000-000000000003';
const ID_RACA = '00000004-0000-4000-8000-000000000001';
const TUTOR_A = '00000005-0000-4000-8000-000000000001';
const TUTOR_B = '00000005-0000-4000-8000-000000000002';

beforeEach(() => {
  query.mockReset();
});

describe('API CliniPet (banco simulado)', () => {
  it('rota inexistente retorna 404 em JSON', async () => {
    const res = await request(app).get('/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Rota não encontrada' });
  });

  it('GET /especialidades lista os registros (200)', async () => {
    query.mockResolvedValueOnce(ok([{ id: ID, nome: 'Cardiologia' }]));
    const res = await request(app).get('/especialidades');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: ID, nome: 'Cardiologia' }]);
  });

  it('GET /especialidades/:id retorna o registro (200)', async () => {
    query.mockResolvedValueOnce(ok([{ id: ID, nome: 'Cardiologia' }]));
    const res = await request(app).get(`/especialidades/${ID}`);
    expect(res.status).toBe(200);
    expect(res.body.nome).toBe('Cardiologia');
  });

  it('GET /especialidades/abc retorna 400 para ID que não é UUID', async () => {
    const res = await request(app).get('/especialidades/abc');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/UUID/);
    expect(query).not.toHaveBeenCalled();
  });

  it('GET /especialidades/:id retorna 404 quando não existe', async () => {
    query.mockResolvedValueOnce(ok([]));
    const res = await request(app).get(`/especialidades/${ID}`);
    expect(res.status).toBe(404);
  });

  it('POST /especialidades cria com UUID gerado pela API (201)', async () => {
    query.mockResolvedValueOnce(written());
    const res = await request(app).post('/especialidades').send({ nome: 'Cardiologia' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^[0-9a-f-]{36}$/);
    const [, params] = query.mock.calls[0] as [string, unknown[]];
    expect(params[0]).toBe('especialidades');
    expect(params[1]).toEqual({ id: res.body.id, nome: 'Cardiologia' });
  });

  it('POST /especialidades com corpo inválido retorna 400 e não toca no banco', async () => {
    const res = await request(app).post('/especialidades').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('nome é obrigatório');
    expect(query).not.toHaveBeenCalled();
  });

  it('PUT /especialidades/:id atualiza o registro (200)', async () => {
    query.mockResolvedValueOnce(ok([{ id: ID, nome: 'Antigo' }])).mockResolvedValueOnce(written());
    const res = await request(app).put(`/especialidades/${ID}`).send({ nome: 'Novo' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: ID, nome: 'Novo' });
    const [, params] = query.mock.calls[1] as [string, unknown[]];
    expect(params).toEqual(['especialidades', { nome: 'Novo' }, ID]);
  });

  it('PUT /especialidades/:id retorna 404 quando não existe', async () => {
    query.mockResolvedValueOnce(ok([]));
    const res = await request(app).put(`/especialidades/${ID}`).send({ nome: 'Novo' });
    expect(res.status).toBe(404);
  });

  it('DELETE /especialidades/:id remove (200) e retorna 404 se não existir', async () => {
    query.mockResolvedValueOnce(written());
    const removido = await request(app).delete(`/especialidades/${ID}`);
    expect(removido.status).toBe(200);

    query.mockResolvedValueOnce([{ affectedRows: 0 }, []] as never);
    const inexistente = await request(app).delete(`/especialidades/${ID}`);
    expect(inexistente.status).toBe(404);
  });

  it('DELETE com registros vinculados retorna 409 (FK do banco)', async () => {
    query.mockRejectedValueOnce({
      code: 'ER_ROW_IS_REFERENCED_2',
      sqlMessage: 'Cannot delete: CONSTRAINT `fk_veterinario_especialidade` FOREIGN KEY ...',
    });
    const res = await request(app).delete(`/especialidades/${ID}`);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/fk_veterinario_especialidade/);
  });

  it('POST /racas com especie_id inexistente retorna 400 (FK do banco)', async () => {
    query.mockRejectedValueOnce({
      code: 'ER_NO_REFERENCED_ROW_2',
      sqlMessage: 'Cannot add: CONSTRAINT `fk_raca_especie` FOREIGN KEY ...',
    });
    const res = await request(app).post('/racas').send({ nome: 'Labrador', especie_id: ID });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Referência inválida/);
  });

  it('POST /pets sem tutores retorna 400 (regra 1)', async () => {
    const res = await request(app)
      .post('/pets')
      .send({ nome: 'Thor', raca_id: ID_RACA, data_nascimento: '2020-05-10', peso: 30.5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/tutor/);
    expect(query).not.toHaveBeenCalled();
  });

  it('POST /pets grava o pet e os tutores na mesma transação (201)', async () => {
    query.mockResolvedValue(written());
    const res = await request(app)
      .post('/pets')
      .send({
        nome: 'Thor',
        raca_id: ID_RACA,
        data_nascimento: '2020-05-10',
        peso: 30.5,
        tutores: [{ tutor_id: TUTOR_A, responsavel_financeiro: true }, { tutor_id: TUTOR_B }],
      });
    expect(res.status).toBe(201);
    expect(res.body.tutores).toHaveLength(2);
    expect(query).toHaveBeenCalledTimes(3); // 1 pet + 2 vínculos
    expect(String(query.mock.calls[1]?.[0])).toContain('pet_tutores');
  });

  it('DELETE /tutores/:id retorna 409 se o tutor é responsável financeiro de um pet', async () => {
    query.mockResolvedValueOnce(ok([{ total: 1 }]));
    const res = await request(app).delete(`/tutores/${TUTOR_A}`);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/responsável financeiro/);
    expect(query).toHaveBeenCalledTimes(1); // não chegou a executar o DELETE
  });

  it('GET /relatorios/estoque-baixo devolve o resultado do SQL (200)', async () => {
    query.mockResolvedValueOnce(
      ok([{ Estoque_ID: ID, Nome_Item: 'Vacina V10', Quantidade_Disponivel: 2, Situacao_Estoque: 'Estoque Crítico' }]),
    );
    const res = await request(app).get('/relatorios/estoque-baixo');
    expect(res.status).toBe(200);
    expect(res.body[0].Situacao_Estoque).toBe('Estoque Crítico');
  });
});
