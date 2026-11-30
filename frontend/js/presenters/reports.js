// PRESENTER: as perguntas do cliente (consultas avançadas do banco) como relatórios navegáveis
import { reports } from '../entities.js';
import { api } from '../model.js';
import { badge, emptyState, fmtDate, fmtDateTime, fmtMoney, fmtNumber, h, pageHead } from '../view.js';

const isId = (key) => /(^|_)id$/i.test(key);
const label = (key) => key.replaceAll('_', ' ');
const isMoney = (key) => /Faturamento|Receita|Gasto/i.test(key);

function cell(key, value) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') return isMoney(key) ? fmtMoney(value) : fmtNumber(value);
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value)) return fmtDateTime(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return fmtDate(value);
    if (/^Situacao/i.test(key)) {
      return badge(value, /Vencido|Cr[ií]tico/.test(value) ? 'coral' : 'gold');
    }
  }
  return value;
}

function dataTable(rows) {
  if (rows.length === 0) return emptyState('Nenhum resultado', 'A consulta não retornou linhas.');
  const keys = Object.keys(rows[0]).filter((k) => !isId(k));
  const numeric = (k) => typeof rows[0][k] === 'number';
  return h('div', {},
    h('div', { class: 'table-wrap' }, h('table', {},
      h('thead', {}, h('tr', {}, keys.map((k) => h('th', { class: numeric(k) ? 'num' : '' }, label(k))))),
      h('tbody', {}, rows.map((r) => h('tr', {}, keys.map((k) => h('td', { class: numeric(k) ? 'num' : '' }, cell(k, r[k]))))))),
    ),
    h('div', { class: 'table-foot' }, `${rows.length} ${rows.length === 1 ? 'linha' : 'linhas'}`));
}

export async function reportsPresenter(root, [selected]) {
  const current = reports.find((r) => r.id === selected) ?? reports[0];
  const result = h('div', {}, h('div', { class: 'skeleton', style: 'margin:20px' }));

  async function load(paramValue) {
    try {
      const qs = current.param ? `?${current.param.name}=${encodeURIComponent(paramValue)}` : '';
      result.replaceChildren(dataTable(await api.get(`${current.path}${qs}`)));
    } catch (error) {
      result.replaceChildren(emptyState('Não foi possível carregar', error.message));
    }
  }

  const link = (r) => h('a', { class: `report-link ${r.id === current.id ? 'active' : ''}`.trim(), href: `#/relatorios/${r.id}` },
    h('span', { class: 'n' }, r.n), h('span', { class: 't' }, r.title));

  let paramBox = null;
  if (current.param) {
    const input = h('input', { type: 'number', min: '0', value: String(current.param.value), 'aria-label': current.param.label });
    input.addEventListener('change', () => load(input.value === '' ? current.param.value : input.value));
    paramBox = h('div', { class: 'param' }, current.param.label, input, current.param.suffix);
  }

  root.replaceChildren(
    pageHead({ eyebrow: 'Banco de dados', title: 'Consultas avançadas', subtitle: 'As perguntas do cliente respondidas diretamente por SQL (JOIN, GROUP BY, HAVING e views).' }),
    h('div', { class: 'reports' },
      h('nav', { class: 'card report-nav', 'aria-label': 'Perguntas' },
        h('div', { class: 'report-group' }, 'Perguntas do cliente'),
        reports.filter((r) => !r.extra).map(link),
        h('div', { class: 'report-group' }, 'Extras'),
        reports.filter((r) => r.extra).map(link)),
      h('section', { class: 'card' },
        h('div', { class: 'report-head' },
          h('div', { class: 'eyebrow' }, current.extra ? `Extra ${current.n.slice(1)}` : `Pergunta ${current.n}`),
          h('h2', {}, current.ask),
          h('p', {}, current.why),
          h('div', { class: 'report-meta' },
            current.view ? badge(`view · ${current.view}`, 'plain') : badge('consulta SQL', 'plain'),
            h('span', { class: 'badge plain mono' }, `GET ${current.path}`)),
          paramBox),
        result)));

  await load(current.param?.value);
}
