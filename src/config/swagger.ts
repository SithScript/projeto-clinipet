/**
 * Especificação OpenAPI 3.0 da API. Os paths dos CRUDs são gerados a partir da lista de recursos
 * abaixo (um único lugar para manter), e os paths especiais (N:N e relatórios) são declarados à mão.
 */
type Json = Record<string, unknown>;

const UUID_EXAMPLE = '00000006-0000-4000-8000-000000000001';
const uuid = (description?: string): Json => ({
  type: 'string',
  format: 'uuid',
  example: UUID_EXAMPLE,
  ...(description ? { description } : {}),
});
const text = (example: string, extra: Json = {}): Json => ({ type: 'string', example, ...extra });

interface ResourceDoc {
  path: string;
  tag: string;
  schema: string;
  label: string;
  props: Record<string, Json>;
  required: string[];
  filters?: string[];
  createSchema?: string;
}

const resources: ResourceDoc[] = [
  {
    path: 'especialidades', tag: 'Especialidades', schema: 'Especialidade', label: 'especialidade',
    props: { nome: text('Cardiologia') }, required: ['nome'],
  },
  {
    path: 'veterinarios', tag: 'Veterinários', schema: 'Veterinario', label: 'veterinário',
    props: { nome: text('Dr. Lucas Mendes'), crmv: text('CRMV-PR 9012'), especialidade_id: uuid() },
    required: ['nome', 'crmv', 'especialidade_id'], filters: ['especialidade_id'],
  },
  {
    path: 'especies', tag: 'Espécies', schema: 'Especie', label: 'espécie',
    props: { nome: text('Cão') }, required: ['nome'],
  },
  {
    path: 'racas', tag: 'Raças', schema: 'Raca', label: 'raça',
    props: { nome: text('Labrador'), especie_id: uuid() }, required: ['nome', 'especie_id'], filters: ['especie_id'],
  },
  {
    path: 'tutores', tag: 'Tutores', schema: 'Tutor', label: 'tutor',
    props: {
      nome: text('Ana Clara Lima'),
      cpf: text('111.222.333-44'),
      telefone: text('(41) 98888-1111'),
      email: text('ana.lima@email.com', { nullable: true }),
    },
    required: ['nome', 'cpf', 'telefone'],
  },
  {
    path: 'pets', tag: 'Pets', schema: 'Pet', label: 'pet', createSchema: 'PetCreateInput',
    props: {
      nome: text('Thor'),
      raca_id: uuid(),
      data_nascimento: text('2020-05-10', { format: 'date' }),
      peso: { type: 'number', example: 30.5, description: 'Em kg (até 999,99)' },
    },
    required: ['nome', 'raca_id', 'data_nascimento', 'peso'], filters: ['raca_id'],
  },
  {
    path: 'consultas', tag: 'Consultas', schema: 'Consulta', label: 'consulta',
    props: {
      pet_id: uuid(),
      veterinario_id: uuid(),
      data_hora: text('2026-01-10 09:00:00', { description: 'AAAA-MM-DD HH:mm[:ss]' }),
      queixa_principal: text('Apatia e falta de apetite'),
      diagnostico: text('Infecção leve', { nullable: true }),
    },
    required: ['pet_id', 'veterinario_id', 'data_hora', 'queixa_principal'],
    filters: ['pet_id', 'veterinario_id'],
  },
];

const ref = (name: string): Json => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: Json): Json => ({ 'application/json': { schema } });
const err = (description: string): Json => ({ description, content: json(ref('Error')) });
const idParam: Json = { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } };

function crudPaths(r: ResourceDoc): Json {
  const body = (name: string): Json => ({ required: true, content: json(ref(name)) });
  const filterParams = (r.filters ?? []).map((f) => ({
    name: f, in: 'query', required: false, schema: { type: 'string', format: 'uuid' }, description: `Filtra por ${f}`,
  }));
  return {
    [`/${r.path}`]: {
      get: {
        tags: [r.tag], summary: `Lista todos(as) os(as) ${r.path}`, parameters: filterParams,
        responses: { 200: { description: 'Lista', content: json({ type: 'array', items: ref(r.schema) }) } },
      },
      post: {
        tags: [r.tag], summary: `Cadastra ${r.label}`, requestBody: body(r.createSchema ?? `${r.schema}Input`),
        responses: {
          201: { description: 'Criado(a)', content: json(ref(r.schema)) },
          400: err('Dados inválidos'),
          409: err('Valor duplicado'),
        },
      },
    },
    [`/${r.path}/search/{keyword}`]: {
      get: {
        tags: [r.tag], summary: `Pesquisa ${r.path} por palavra-chave`,
        parameters: [{ name: 'keyword', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Resultados', content: json({ type: 'array', items: ref(r.schema) }) } },
      },
    },
    [`/${r.path}/{id}`]: {
      get: {
        tags: [r.tag], summary: `Consulta ${r.label} pelo ID`, parameters: [idParam],
        responses: { 200: { description: 'Encontrado(a)', content: json(ref(r.schema)) }, 400: err('ID inválido'), 404: err('Não encontrado(a)') },
      },
      put: {
        tags: [r.tag], summary: `Atualiza ${r.label} (substitui todos os campos)`, parameters: [idParam],
        requestBody: body(`${r.schema}Input`),
        responses: {
          200: { description: 'Atualizado(a)', content: json(ref(r.schema)) },
          400: err('Dados inválidos'), 404: err('Não encontrado(a)'), 409: err('Valor duplicado'),
        },
      },
      delete: {
        tags: [r.tag], summary: `Remove ${r.label}`, parameters: [idParam],
        responses: {
          200: { description: 'Removido(a)', content: json(ref('Message')) },
          400: err('ID inválido'), 404: err('Não encontrado(a)'), 409: err('Existem registros vinculados'),
        },
      },
    },
  };
}

const petTutorBody: Json = {
  required: true,
  content: json({
    type: 'object', required: ['tutor_id'],
    properties: { tutor_id: uuid(), responsavel_financeiro: { type: 'boolean', example: false } },
  }),
};
const petIdParam: Json = { name: 'petId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } };
const tutorIdParam: Json = { name: 'tutorId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } };

const rel = (summary: string, extra: Json[] = []): Json => ({
  get: {
    tags: ['Relatórios'], summary, parameters: extra,
    responses: { 200: { description: 'Resultado da consulta', content: json({ type: 'array', items: { type: 'object' } }) } },
  },
});

const specialPaths: Json = {
  '/pets/{petId}/tutores': {
    get: { tags: ['Pets'], summary: 'Lista os tutores do pet', parameters: [petIdParam], responses: { 200: { description: 'Tutores' }, 404: err('Pet não encontrado') } },
    post: { tags: ['Pets'], summary: 'Vincula um tutor ao pet', parameters: [petIdParam], requestBody: petTutorBody, responses: { 201: { description: 'Vinculado' }, 400: err('Dados inválidos'), 404: err('Pet não encontrado'), 409: err('Tutor já vinculado') } },
  },
  '/pets/{petId}/tutores/{tutorId}': {
    put: {
      tags: ['Pets'], summary: 'Define o responsável financeiro do pet', parameters: [petIdParam, tutorIdParam],
      requestBody: { required: true, content: json({ type: 'object', required: ['responsavel_financeiro'], properties: { responsavel_financeiro: { type: 'boolean', example: true } } }) },
      responses: { 200: { description: 'Atualizado' }, 400: err('Dados inválidos'), 404: err('Vínculo não encontrado'), 409: err('O pet precisa de um responsável financeiro') },
    },
    delete: { tags: ['Pets'], summary: 'Desvincula o tutor do pet', parameters: [petIdParam, tutorIdParam], responses: { 200: { description: 'Desvinculado' }, 404: err('Vínculo não encontrado'), 409: err('Regra de tutores do pet') } },
  },
  '/relatorios/historico-pets': rel('Pergunta 1 - histórico de atendimentos (view)', [{ name: 'pet_id', in: 'query', schema: { type: 'string', format: 'uuid' } }]),
  '/relatorios/faturamento-veterinarios': rel('Pergunta 2 - faturamento por veterinário'),
  '/relatorios/faturamento-especialidades': rel('Pergunta 2 (continuação) - faturamento por especialidade'),
  '/relatorios/vacinas-proximas': rel('Pergunta 3 - vacinas com dose nos próximos 30 dias (view)'),
  '/relatorios/procedimentos-mais-realizados': rel('Pergunta 4 - procedimentos mais realizados e receita'),
  '/relatorios/atendimentos-por-raca': rel('Pergunta 5 - atendimentos por espécie e raça', [{ name: 'minimo', in: 'query', schema: { type: 'integer', default: 2 }, description: 'Só raças com mais atendimentos que este valor' }]),
  '/relatorios/maiores-gastos-tutores': rel('Extra - tutores com maiores gastos'),
  '/relatorios/estoque-alertas': rel('Pergunta 6 - medicamentos abaixo do mínimo ou vencidos'),
  '/relatorios/estoque-baixo': rel('Extra - itens com menos de 10 unidades'),
  '/relatorios/estoque-abaixo-minimo': rel('Extra - itens abaixo do mínimo configurado'),
  '/relatorios/estoque-vencidos': rel('Extra - itens vencidos'),
};

function schemas(): Json {
  const out: Json = {
    Error: { type: 'object', properties: { error: { type: 'string', example: 'nome é obrigatório' } } },
    Message: { type: 'object', properties: { message: { type: 'string' } } },
    PetCreateInput: {
      type: 'object',
      required: ['nome', 'raca_id', 'data_nascimento', 'peso', 'tutores'],
      properties: {
        nome: text('Thor'), raca_id: uuid(), data_nascimento: text('2020-05-10', { format: 'date' }), peso: { type: 'number', example: 30.5 },
        tutores: {
          type: 'array', minItems: 1, description: 'Exatamente um tutor deve ser o responsável financeiro',
          items: { type: 'object', required: ['tutor_id'], properties: { tutor_id: uuid(), responsavel_financeiro: { type: 'boolean' } } },
        },
      },
    },
  };
  for (const r of resources) {
    out[r.schema] = { type: 'object', properties: { id: { ...uuid(), readOnly: true }, ...r.props } };
    out[`${r.schema}Input`] = { type: 'object', required: r.required, properties: r.props };
  }
  return out;
}

export const swaggerSpec: Json = {
  openapi: '3.0.3',
  info: {
    title: 'CliniPet API',
    version: '1.0.0',
    description: 'API REST da clínica veterinária CliniPet, construída sobre o banco de dados MySQL do projeto. Identificadores em UUID.',
  },
  servers: [{ url: '/', description: 'Servidor atual' }],
  tags: [...resources.map((r) => ({ name: r.tag })), { name: 'Relatórios' }],
  paths: Object.assign({}, ...resources.map(crudPaths), specialPaths) as Json,
  components: { schemas: schemas() },
};
