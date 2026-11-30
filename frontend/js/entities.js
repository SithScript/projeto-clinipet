// Configuração declarativa das telas de cadastro (colunas, campos e relacionamentos).
import { fmtDate, fmtDateTime } from './view.js';

const text = (key, label, extra = {}) => ({ key, label, type: 'text', required: true, ...extra });

export const entities = {
  pets: {
    title: 'Pets', singular: 'Pet', path: '/pets', eyebrow: 'Clínica',
    subtitle: 'Pacientes da clínica, com raça, peso e tutores.',
    refs: ['racas', 'especies'], hasProntuario: true,
    columns: [
      { label: 'Nome', cls: 'strong', render: (r) => r.nome },
      { label: 'Espécie', render: (r, n) => n.name('especies', n.find('racas', r.raca_id)?.especie_id) },
      { label: 'Raça', render: (r, n) => n.name('racas', r.raca_id) },
      { label: 'Nascimento', render: (r) => fmtDate(r.data_nascimento) },
      { label: 'Peso', cls: 'num', render: (r) => `${Number(r.peso).toLocaleString('pt-BR')} kg` },
    ],
    fields: [
      text('nome', 'Nome', { maxlength: 100 }),
      { key: 'raca_id', label: 'Raça', type: 'select', required: true, ref: 'racas', option: (r, n) => `${r.nome} · ${n.name('especies', r.especie_id)}` },
      { key: 'data_nascimento', label: 'Data de nascimento', type: 'date', required: true },
      { key: 'peso', label: 'Peso (kg)', type: 'number', required: true, step: '0.01', min: '0.01', max: '999.99' },
    ],
  },
  tutores: {
    title: 'Tutores', singular: 'Tutor', path: '/tutores', eyebrow: 'Clínica',
    subtitle: 'Responsáveis pelos pets, com contato e CPF.',
    refs: [],
    columns: [
      { label: 'Nome', cls: 'strong', render: (r) => r.nome },
      { label: 'CPF', render: (r) => r.cpf },
      { label: 'Telefone', render: (r) => r.telefone },
      { label: 'E-mail', render: (r) => r.email ?? '—' },
    ],
    fields: [
      text('nome', 'Nome completo', { maxlength: 150, full: true }),
      text('cpf', 'CPF', { placeholder: '000.000.000-00', mask: 'cpf', maxlength: 14 }),
      text('telefone', 'Telefone', { placeholder: '(00) 00000-0000', mask: 'phone', maxlength: 15 }),
      { key: 'email', label: 'E-mail', type: 'email', required: false, full: true, maxlength: 100 },
    ],
  },
  consultas: {
    title: 'Consultas', singular: 'Consulta', path: '/consultas', eyebrow: 'Clínica',
    subtitle: 'Atendimentos realizados, com queixa e diagnóstico.',
    refs: ['pets', 'veterinarios'],
    sort: (a, b) => b.data_hora.localeCompare(a.data_hora),
    columns: [
      { label: 'Data', cls: 'strong', render: (r) => fmtDateTime(r.data_hora) },
      { label: 'Pet', render: (r, n) => n.name('pets', r.pet_id) },
      { label: 'Veterinário', render: (r, n) => n.name('veterinarios', r.veterinario_id) },
      { label: 'Queixa principal', cls: 'clip', render: (r) => r.queixa_principal },
      { label: 'Diagnóstico', cls: 'clip', render: (r) => r.diagnostico ?? '—' },
    ],
    fields: [
      { key: 'pet_id', label: 'Pet', type: 'select', required: true, ref: 'pets', option: (r) => r.nome },
      { key: 'veterinario_id', label: 'Veterinário', type: 'select', required: true, ref: 'veterinarios', option: (r) => r.nome },
      { key: 'data_hora', label: 'Data e hora', type: 'datetime-local', required: true, full: true },
      { key: 'queixa_principal', label: 'Queixa principal', type: 'textarea', required: true, full: true },
      { key: 'diagnostico', label: 'Diagnóstico', type: 'textarea', required: false, full: true },
    ],
  },
  veterinarios: {
    title: 'Veterinários', singular: 'Veterinário', path: '/veterinarios', eyebrow: 'Clínica',
    subtitle: 'Equipe clínica, com CRMV e especialidade.',
    refs: ['especialidades'],
    columns: [
      { label: 'Nome', cls: 'strong', render: (r) => r.nome },
      { label: 'CRMV', render: (r) => r.crmv },
      { label: 'Especialidade', render: (r, n) => n.name('especialidades', r.especialidade_id) },
    ],
    fields: [
      text('nome', 'Nome', { maxlength: 150, full: true }),
      text('crmv', 'CRMV', { placeholder: 'CRMV-PR 0000' }),
      { key: 'especialidade_id', label: 'Especialidade', type: 'select', required: true, ref: 'especialidades', option: (r) => r.nome },
    ],
  },
  racas: {
    title: 'Raças', singular: 'Raça', path: '/racas', eyebrow: 'Cadastros',
    subtitle: 'Cada raça pertence a uma espécie.',
    refs: ['especies'],
    columns: [
      { label: 'Raça', cls: 'strong', render: (r) => r.nome },
      { label: 'Espécie', render: (r, n) => n.name('especies', r.especie_id) },
    ],
    fields: [
      text('nome', 'Nome', { maxlength: 50 }),
      { key: 'especie_id', label: 'Espécie', type: 'select', required: true, ref: 'especies', option: (r) => r.nome },
    ],
  },
  especies: {
    title: 'Espécies', singular: 'Espécie', path: '/especies', eyebrow: 'Cadastros',
    subtitle: 'Cães, gatos, aves e outros pequenos animais.',
    refs: [],
    columns: [{ label: 'Espécie', cls: 'strong', render: (r) => r.nome }],
    fields: [text('nome', 'Nome', { maxlength: 50, full: true })],
  },
  especialidades: {
    title: 'Especialidades', singular: 'Especialidade', path: '/especialidades', eyebrow: 'Cadastros',
    subtitle: 'Áreas de atuação dos veterinários.',
    refs: [],
    columns: [{ label: 'Especialidade', cls: 'strong', render: (r) => r.nome }],
    fields: [text('nome', 'Nome', { maxlength: 100, full: true })],
  },
};

// As perguntas do cliente (database/4_Consultas_avancadas.sql) servidas pela API
export const reports = [
  { id: 'historico', n: '1', title: 'Histórico de atendimentos por pet', path: '/relatorios/historico-pets', view: 'vw_historico_atendimentos_pets',
    ask: 'Qual o histórico de atendimentos (consultas, procedimentos e medicamentos) de cada pet?',
    why: 'É o prontuário completo: o veterinário acompanha a saúde do animal sem fichas de papel.' },
  { id: 'fat-vet', n: '2a', title: 'Faturamento por veterinário', path: '/relatorios/faturamento-veterinarios',
    ask: 'Qual o faturamento por veterinário, em ordem decrescente?',
    why: 'A gestão enxerga quais profissionais geram mais receita.' },
  { id: 'fat-esp', n: '2b', title: 'Faturamento por especialidade', path: '/relatorios/faturamento-especialidades',
    ask: 'Qual o faturamento por especialidade, em ordem decrescente?',
    why: 'Mostra quais áreas da clínica são mais rentáveis.' },
  { id: 'vacinas', n: '3', title: 'Vacinas dos próximos 30 dias', path: '/relatorios/vacinas-proximas', view: 'vw_vacinas_proximas_vencer',
    ask: 'Quais vacinas têm dose prevista para os próximos 30 dias, e de quais pets e tutores?',
    why: 'Gera a lista de ligações para lembrar o tutor e agendar a revacinação.' },
  { id: 'procedimentos', n: '4', title: 'Procedimentos mais realizados', path: '/relatorios/procedimentos-mais-realizados',
    ask: 'Quais os procedimentos mais realizados e a receita de cada um?',
    why: 'Revela os serviços mais procurados e mais rentáveis.' },
  { id: 'racas', n: '5', title: 'Atendimentos por espécie e raça', path: '/relatorios/atendimentos-por-raca',
    ask: 'Qual a quantidade de atendimentos por espécie e raça, e quais raças têm mais de 2 atendimentos?',
    why: 'Direciona campanhas e a compra de insumos para o público que mais frequenta a clínica.',
    param: { name: 'minimo', label: 'Mostrar raças com mais de', suffix: 'atendimentos', value: 2 } },
  { id: 'estoque', n: '6', title: 'Medicamentos em alerta', path: '/relatorios/estoque-alertas',
    ask: 'Quais medicamentos estão com estoque abaixo do mínimo ou com validade vencida?',
    why: 'Evita faltar medicamento e impede o uso de item vencido nas prescrições.' },
  { id: 'tutores', n: 'E1', extra: true, title: 'Tutores com maiores gastos', path: '/relatorios/maiores-gastos-tutores',
    ask: 'Quais tutores possuem os maiores gastos com atendimentos?',
    why: 'Base para programas de fidelidade e campanhas.' },
  { id: 'baixo', n: 'E2', extra: true, title: 'Estoque com menos de 10 unidades', path: '/relatorios/estoque-baixo',
    ask: 'Quais itens (medicamentos e vacinas) têm menos de 10 unidades?',
    why: 'Lista de reposição por urgência, independente do mínimo de cada item.' },
];
