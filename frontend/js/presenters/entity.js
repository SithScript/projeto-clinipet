// PRESENTER: lista + busca + criar/editar/excluir de uma entidade, a partir da configuração em entities.js
import { entities } from '../entities.js';
import { api, clearCache, listCached, loadLookup } from '../model.js';
import { badge, confirmDialog, emptyState, h, icon, maskCpf, maskPhone, openModal, pageHead, toast } from '../view.js';
import { openProntuario } from './prontuario.js';

const debounce = (fn, ms) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
};

function buildInput(field, value, lookup) {
  const common = { id: `f-${field.key}`, name: field.key, required: field.required, placeholder: field.placeholder, maxlength: field.maxlength };
  let input;
  if (field.type === 'select') {
    input = h('select', common,
      h('option', { value: '' }, 'Selecione…'),
      lookup.list(field.ref).map((r) => h('option', { value: r.id }, field.option(r, lookup))));
  } else if (field.type === 'textarea') {
    input = h('textarea', common);
  } else {
    input = h('input', { ...common, type: field.type, step: field.step, min: field.min, max: field.max });
  }
  const initial = field.type === 'datetime-local' ? (value ?? '').replace(' ', 'T').slice(0, 16) : (value ?? '');
  input.value = initial;
  if (field.mask) {
    const mask = field.mask === 'cpf' ? maskCpf : maskPhone;
    input.addEventListener('input', () => { input.value = mask(input.value); });
  }
  return input;
}

function tutorPicker(tutores) {
  const group = `resp-${Math.random().toString(36).slice(2)}`;
  const rowsEl = h('div');
  const ensureOne = () => {
    const radios = [...rowsEl.querySelectorAll('input[type=radio]')];
    if (radios.length && !radios.some((r) => r.checked)) radios[0].checked = true;
  };
  const addRow = (checked = false) => {
    const select = h('select', { required: true, 'aria-label': 'Tutor' },
      h('option', { value: '' }, 'Selecione o tutor…'),
      tutores.map((t) => h('option', { value: t.id }, `${t.nome} · ${t.cpf}`)));
    const radio = h('input', { type: 'radio', name: group });
    radio.checked = checked;
    const remove = h('button', { class: 'icon-btn danger', type: 'button', 'aria-label': 'Remover tutor', onclick: () => {
      if (rowsEl.children.length > 1) { row.remove(); ensureOne(); }
    } }, icon('x', 16));
    const row = h('div', { class: 'tutor-row' }, select, h('label', {}, radio, 'Responsável financeiro'), remove);
    rowsEl.append(row);
  };
  addRow(true);
  const node = h('div', { class: 'full' },
    h('p', { class: 'section-title' }, 'Tutores do pet (um deles é o responsável financeiro)'),
    rowsEl,
    h('button', { class: 'btn ghost sm', type: 'button', onclick: () => addRow() }, icon('plus', 14), 'Adicionar outro tutor'));
  const read = () => [...rowsEl.children].map((row) => ({
    tutor_id: row.querySelector('select').value,
    responsavel_financeiro: row.querySelector('input[type=radio]').checked,
  }));
  return { node, read };
}

export async function entityPresenter(root, key) {
  const cfg = entities[key];
  let lookup = await loadLookup(cfg.refs);
  let query = '';

  const host = h('div', { class: 'card' });
  const search = h('input', {
    type: 'search', placeholder: `Buscar ${cfg.title.toLowerCase()}…`, 'aria-label': `Buscar ${cfg.title.toLowerCase()}`,
    oninput: debounce((e) => { query = e.target.value.trim(); reload(); }, 250),
  });
  root.replaceChildren(
    pageHead({
      eyebrow: cfg.eyebrow, title: cfg.title, subtitle: cfg.subtitle,
      actions: [
        h('div', { class: 'search' }, icon('search', 16), search),
        h('button', { class: 'btn', type: 'button', onclick: () => openForm() }, icon('plus', 16), `Adicionar ${cfg.singular.toLowerCase()}`),
      ],
    }),
    host);

  function render(rows) {
    if (rows.length === 0) {
      host.replaceChildren(emptyState(query ? 'Nenhum resultado' : `Nenhum(a) ${cfg.singular.toLowerCase()} cadastrado(a)`, query ? 'Tente outra palavra-chave.' : 'Use o botão acima para adicionar.'));
      return;
    }
    const head = h('tr', {}, cfg.columns.map((c) => h('th', { class: c.cls === 'num' ? 'num' : '' }, c.label)), h('th', {}));
    const body = rows.map((row) => h('tr', {},
      cfg.columns.map((c) => h('td', { class: c.cls ?? '', title: c.cls === 'clip' ? c.render(row, lookup) : null }, c.render(row, lookup))),
      h('td', { class: 'actions-cell' },
        cfg.hasProntuario && h('button', { class: 'btn ghost sm', type: 'button', onclick: () => openProntuario(row, lookup) }, icon('file', 15), 'Prontuário'),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Editar ${row.nome ?? cfg.singular}`, onclick: () => openForm(row) }, icon('edit', 17)),
        h('button', { class: 'icon-btn danger', type: 'button', 'aria-label': `Excluir ${row.nome ?? cfg.singular}`, onclick: () => remove(row) }, icon('trash', 17)))));
    host.replaceChildren(
      h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, head), h('tbody', {}, body))),
      h('div', { class: 'table-foot' }, `${rows.length} ${rows.length === 1 ? 'registro' : 'registros'}`));
  }

  async function reload() {
    try {
      const path = query ? `${cfg.path}/search/${encodeURIComponent(query)}` : cfg.path;
      let rows = await api.get(path);
      if (cfg.sort) rows = [...rows].sort(cfg.sort);
      render(rows);
    } catch (error) {
      host.replaceChildren(emptyState('Não foi possível carregar', error.message));
    }
  }

  async function remove(row) {
    const label = row.nome ?? cfg.singular.toLowerCase();
    if (!(await confirmDialog(`"${label}" será removido(a) permanentemente.`, { confirmLabel: 'Excluir', danger: true }))) return;
    try {
      await api.del(`${cfg.path}/${row.id}`);
      clearCache();
      toast(`${cfg.singular} removido(a)`);
      lookup = await loadLookup(cfg.refs);
      reload();
    } catch (error) {
      toast(error.message, 'error'); // ex.: 409 quando há registros vinculados
    }
  }

  async function openForm(row) {
    const editing = Boolean(row);
    const picker = key === 'pets' && !editing ? tutorPicker(await listCached('/tutores')) : null;
    const inputs = {};
    const grid = h('div', { class: 'form-grid' });
    for (const field of cfg.fields) {
      const input = buildInput(field, row?.[field.key], lookup);
      inputs[field.key] = input;
      grid.append(h('label', { class: `field ${field.full ? 'full' : ''}`.trim() }, h('span', {}, field.label, field.required ? h('span', { class: 'req' }, ' *') : null), input));
    }
    if (picker) grid.append(picker.node);
    const errorBox = h('div', { class: 'form-error', role: 'alert', hidden: true });
    const form = h('form', { id: 'entity-form', novalidate: false }, grid, errorBox);
    const submit = h('button', { class: 'btn', type: 'submit', form: 'entity-form' }, editing ? 'Salvar alterações' : 'Cadastrar');
    const modal = openModal({
      title: `${editing ? 'Editar' : 'Adicionar'} ${cfg.singular.toLowerCase()}`,
      subtitle: editing ? 'Todos os campos são enviados novamente (PUT).' : 'Campos com * são obrigatórios.',
      body: form,
      footer: [h('button', { class: 'btn ghost', type: 'button', onclick: () => modal.close() }, 'Cancelar'), submit],
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorBox.hidden = true;
      submit.disabled = true;
      try {
        const payload = {};
        for (const field of cfg.fields) {
          const raw = inputs[field.key].value;
          payload[field.key] = field.type === 'number' ? (raw === '' ? '' : Number(raw)) : raw.trim();
        }
        if (picker) payload.tutores = picker.read();
        if (editing) await api.put(`${cfg.path}/${row.id}`, payload);
        else await api.post(cfg.path, payload);
        clearCache();
        modal.close();
        toast(`${cfg.singular} ${editing ? 'atualizado(a)' : 'cadastrado(a)'} com sucesso`);
        lookup = await loadLookup(cfg.refs);
        reload();
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });
  }

  await reload();
}
