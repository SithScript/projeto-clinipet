// PRESENTER: painel inicial (KPIs + alertas vindos das views e consultas avançadas)
import { api } from '../model.js';
import { badge, bars, daysUntil, emptyState, fmtDate, fmtMoney, fmtNumber, h, pageHead } from '../view.js';

const kpi = (label, value, sub, tone) => h('div', { class: 'card kpi', style: `--tone:${tone}` },
  h('div', { class: 'kpi-label' }, label), h('div', { class: 'kpi-value' }, value), h('div', { class: 'kpi-sub' }, sub));

const panel = (title, meta, content) => h('section', { class: 'card card-pad' },
  h('div', { class: 'card-head' }, h('h2', {}, title), meta && h('span', {}, meta)), content);

export async function dashboardPresenter(root) {
  const [tutores, pets, consultas, fatVet, vacinas, alertas, racas] = await Promise.all([
    api.get('/tutores'), api.get('/pets'), api.get('/consultas'),
    api.get('/relatorios/faturamento-veterinarios'),
    api.get('/relatorios/vacinas-proximas'),
    api.get('/relatorios/estoque-alertas'),
    api.get('/relatorios/atendimentos-por-raca?minimo=0'),
  ]);
  const faturamento = fatVet.reduce((s, r) => s + Number(r.Faturamento_Total), 0);
  const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  const vacinasList = vacinas.length === 0
    ? emptyState('Nenhuma dose prevista', 'Não há vacinas a vencer nos próximos 30 dias.')
    : h('div', { class: 'list' }, vacinas.map((v) => {
      const dias = daysUntil(v.Data_Proxima_Dose);
      return h('div', { class: 'item' },
        h('div', {}, h('strong', {}, `${v.Pet_Nome} · ${v.Vacina_Nome}`), h('small', {}, `${v.Tutor_Nome} · ${v.Tutor_Telefone}`)),
        h('div', { style: 'text-align:right' }, badge(dias <= 0 ? 'Hoje' : `em ${dias} dias`, dias <= 7 ? 'coral' : 'gold'), h('small', { style: 'display:block;margin-top:4px' }, fmtDate(v.Data_Proxima_Dose))));
    }));

  const alertasList = alertas.length === 0
    ? emptyState('Estoque em dia', 'Nenhum medicamento vencido ou abaixo do mínimo.')
    : h('div', { class: 'list' }, alertas.map((a) => h('div', { class: 'item' },
      h('div', {}, h('strong', {}, a.Nome_Item),
        h('small', {}, a.Situacao.startsWith('Vencido') ? `Venceu em ${fmtDate(a.Validade)}` : `${a.Quantidade} un. em estoque · mínimo ${a.Quantidade_Minima}`)),
      badge(a.Situacao, a.Situacao.startsWith('Vencido') ? 'coral' : 'gold'))));

  root.replaceChildren(
    pageHead({ eyebrow: hoje, title: 'Painel', subtitle: 'Visão geral da clínica: atendimentos, faturamento e alertas do dia.' }),
    h('div', { class: 'grid kpis' },
      kpi('Tutores', fmtNumber(tutores.length), 'cadastrados', 'var(--teal)'),
      kpi('Pets', fmtNumber(pets.length), 'em acompanhamento', 'var(--coral)'),
      kpi('Consultas', fmtNumber(consultas.length), 'registradas', 'var(--gold)'),
      kpi('Faturamento', fmtMoney(faturamento), 'soma de todas as contas', 'var(--teal-d)')),
    h('div', { class: 'grid cols-2' },
      h('div', { class: 'stack' },
        panel('Faturamento por veterinário', 'Pergunta 2', bars(fatVet.map((r) => ({ label: `${r.Veterinario_Nome} · ${r.Especialidade_Nome}`, value: Number(r.Faturamento_Total), display: fmtMoney(r.Faturamento_Total) })))),
        panel('Atendimentos por raça', 'Pergunta 5', bars(racas.map((r) => ({ label: `${r.Raca_Nome} (${r.Especie_Nome})`, value: Number(r.Total_Atendimentos), display: fmtNumber(r.Total_Atendimentos) })), 'coral'))),
      h('div', { class: 'stack' },
        panel('Vacinas nos próximos 30 dias', 'Pergunta 3 · view', vacinasList),
        panel('Medicamentos em alerta', 'Pergunta 6', alertasList))));
}
