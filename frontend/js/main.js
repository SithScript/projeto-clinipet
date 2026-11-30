// Ponto de entrada: navegação por hash (#/painel, #/pets, ...) e montagem do menu.
import { entities } from './entities.js';
import { dashboardPresenter } from './presenters/dashboard.js';
import { entityPresenter } from './presenters/entity.js';
import { reportsPresenter } from './presenters/reports.js';
import { emptyState, h, icon } from './view.js';

const NAV = [
  { group: 'Visão geral' },
  { route: 'painel', label: 'Painel', icon: 'home' },
  { group: 'Clínica' },
  { route: 'pets', label: 'Pets', icon: 'paw' },
  { route: 'tutores', label: 'Tutores', icon: 'users' },
  { route: 'consultas', label: 'Consultas', icon: 'calendar' },
  { route: 'veterinarios', label: 'Veterinários', icon: 'steth' },
  { group: 'Cadastros' },
  { route: 'racas', label: 'Raças', icon: 'tag' },
  { route: 'especies', label: 'Espécies', icon: 'layers' },
  { route: 'especialidades', label: 'Especialidades', icon: 'badge' },
  { group: 'Banco de dados' },
  { route: 'relatorios', label: 'Consultas avançadas', icon: 'chart' },
  { href: '/api-docs', label: 'API (Swagger)', icon: 'code' },
];

const TITLES = { painel: 'Painel', relatorios: 'Consultas avançadas', ...Object.fromEntries(Object.entries(entities).map(([k, v]) => [k, v.title])) };
const presenters = {
  painel: dashboardPresenter,
  relatorios: reportsPresenter,
  ...Object.fromEntries(Object.keys(entities).map((key) => [key, (root) => entityPresenter(root, key)])),
};

const nav = document.getElementById('nav');
nav.replaceChildren(...NAV.map((item) => {
  if (item.group) return h('div', { class: 'nav-group' }, item.group);
  return h('a', { class: 'nav-link', href: item.href ?? `#/${item.route}`, 'data-route': item.route ?? null },
    icon(item.icon), item.label, item.href && h('span', { class: 'ext' }, '↗'));
}));

const view = document.getElementById('view');
let token = 0;

async function render() {
  const [name = 'painel', ...params] = location.hash.replace(/^#\/?/, '').split('/');
  const route = presenters[name] ? name : 'painel';
  const mine = ++token;
  nav.querySelectorAll('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  document.title = `${TITLES[route]} · CliniPet`;
  view.replaceChildren(h('div', { class: 'skeleton' }), h('div', { class: 'skeleton' }));

  const root = h('div');
  try {
    await presenters[route](root, params);
  } catch (error) {
    root.replaceChildren(h('div', { class: 'card card-pad' },
      emptyState('Não foi possível carregar esta tela', error.message),
      h('div', { class: 'actions', style: 'justify-content:center' }, h('button', { class: 'btn', type: 'button', onclick: render }, 'Tentar novamente'))));
  }
  if (mine !== token) return; // o usuário já navegou para outra tela
  view.replaceChildren(root);
  view.style.animation = 'none'; void view.offsetWidth; view.style.animation = '';
  if (params.length === 0) window.scrollTo(0, 0);
}

for (const id of ['modal', 'confirm']) {
  const dlg = document.getElementById(id);
  dlg.addEventListener('click', (event) => { if (event.target === dlg) dlg.close(); });
}
window.addEventListener('hashchange', render);
render();
