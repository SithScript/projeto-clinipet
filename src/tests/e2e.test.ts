import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';

// Ponta a ponta: Express + banco local real (SQLite em memória populado pelos scripts de /database).
process.env.DB_FILE = ':memory:';
let app: Parameters<typeof request>[0];

const ANA = '00000005-0000-4000-8000-000000000001';
const BRUNO = '00000005-0000-4000-8000-000000000002';
const THOR = '00000006-0000-4000-8000-000000000001';
const LABRADOR = '00000004-0000-4000-8000-000000000001';

beforeAll(async () => {
  app = (await import('../app.js')).app;
});

describe('API + banco local (ponta a ponta)', () => {
  it('GET /tutores lista os 9 tutores do seed, inclusive o sem pets', async () => {
    const res = await request(app).get('/tutores');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(9);
    expect(res.body.map((t: { nome: string }) => t.nome)).toContain('Igor Souza (Sem Pet)');
  });

  it('POST /pets grava pet e tutores; GET /pets/:id/tutores mostra 1 responsável financeiro', async () => {
    const created = await request(app).post('/pets').send({
      nome: 'Fred', raca_id: LABRADOR, data_nascimento: '2024-03-10', peso: 12.5,
      tutores: [{ tutor_id: ANA, responsavel_financeiro: true }, { tutor_id: BRUNO }],
    });
    expect(created.status).toBe(201);
    const tutores = await request(app).get(`/pets/${created.body.id}/tutores`);
    expect(tutores.status).toBe(200);
    expect(tutores.body).toHaveLength(2);
    expect(tutores.body.filter((t: { responsavel_financeiro: boolean }) => t.responsavel_financeiro)).toHaveLength(1);
  });

  it('POST /tutores com CPF repetido retorna 409; FK inexistente retorna 400', async () => {
    const dup = await request(app).post('/tutores').send({ nome: 'Outra Ana', cpf: '111.222.333-44', telefone: '(41) 90000-0000' });
    expect(dup.status).toBe(409);
    const fk = await request(app).post('/racas').send({ nome: 'Fantasma', especie_id: '00000003-0000-4000-8000-0000000000ff' });
    expect(fk.status).toBe(400);
    expect(fk.body.error).toMatch(/Referência inválida/);
  });

  it('DELETE bloqueado pela integridade: tutor responsável e pet com consultas retornam 409', async () => {
    expect((await request(app).delete(`/tutores/${ANA}`)).status).toBe(409);
    expect((await request(app).delete(`/pets/${THOR}`)).status).toBe(409);
  });

  it('GET /relatorios/estoque-alertas responde a pergunta 6 com os dados do seed', async () => {
    const res = await request(app).get('/relatorios/estoque-alertas');
    expect(res.status).toBe(200);
    expect(res.body.map((r: { Situacao: string }) => r.Situacao)).toEqual(['Vencido', 'Abaixo do mínimo']);
    const vacinas = await request(app).get('/relatorios/vacinas-proximas');
    expect(vacinas.body).toHaveLength(3);
  });

  it('PUT atualiza e a busca por palavra-chave encontra; curingas do LIKE são escapados', async () => {
    const put = await request(app).put(`/pets/${THOR}`).send({ nome: 'Thor Jr', raca_id: LABRADOR, data_nascimento: '2020-05-10', peso: 31 });
    expect(put.status).toBe(200);
    const found = await request(app).get('/pets/search/thor');
    expect(found.body.map((p: { nome: string }) => p.nome)).toContain('Thor Jr');
    const wildcard = await request(app).get('/pets/search/%25');
    expect(wildcard.body).toEqual([]);
  });
});
