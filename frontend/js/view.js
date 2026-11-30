// VIEW: criação de DOM, formatação e componentes de interface. Nunca usa innerHTML com dados da API.
import { icon } from './icons.js';

export { icon };

/** h('div', {class: 'x', onclick: fn}, filhos...) -> HTMLElement (texto sempre via textContent/TextNode). */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'value') el.value = value;
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  append(el, children);
  return el;
}

export function append(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

// ---------- formatação ----------
export const fmtMoney = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const fmtNumber = (v) => Number(v).toLocaleString('pt-BR');
export const fmtDate = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : (s ?? '—'));
export const fmtDateTime = (s) => (typeof s === 'string' && s.length >= 16 ? `${fmtDate(s)} ${s.slice(11, 16)}` : (s ?? '—'));
export function daysUntil(dateStr) {
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86_400_000);
}
export const maskCpf = (v) => v.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
export const maskPhone = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : '';
  const split = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}${d.length > split ? `-${d.slice(split)}` : ''}`;
};

// ---------- componentes ----------
export const badge = (text, tone = '') => h('span', { class: `badge ${tone}`.trim() }, text);

export function emptyState(title, hint = '') {
  return h('div', { class: 'empty' }, h('b', {}, title), hint);
}

export function pageHead({ eyebrow, title, subtitle, actions }) {
  return h('header', { class: 'page-head' },
    h('div', {}, eyebrow && h('div', { class: 'eyebrow' }, eyebrow), h('h1', {}, title), subtitle && h('p', {}, subtitle)),
    actions && h('div', { class: 'actions' }, actions));
}

/** Barras horizontais proporcionais: items = [{label, value, display}] */
export function bars(items, tone = '') {
  const max = Math.max(...items.map((i) => i.value), 1);
  return h('div', { class: 'bars' }, items.map((i) =>
    h('div', { class: 'bar-row' },
      h('span', { class: 'name', title: i.label }, i.label),
      h('span', { class: 'val' }, i.display),
      h('div', { class: 'bar-track' }, h('div', { class: `bar-fill ${tone}`.trim(), style: `width:${Math.max((i.value / max) * 100, 3)}%` })))));
}

export function toast(message, kind = 'ok') {
  const el = h('div', { class: `toast ${kind === 'error' ? 'error' : ''}`.trim() }, message);
  document.getElementById('toasts').append(el);
  setTimeout(() => el.remove(), kind === 'error' ? 5200 : 3000);
}

export function openModal({ title, subtitle, wide = false, body, footer }) {
  const dlg = document.getElementById('modal');
  dlg.className = wide ? 'wide' : '';
  dlg.replaceChildren(...[
    h('div', { class: 'modal-head' },
      h('div', {}, h('h2', {}, title), subtitle && h('p', { class: 'muted' }, subtitle)),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Fechar', onclick: () => dlg.close() }, icon('x'))),
    h('div', { class: 'modal-body' }, body),
    footer ? h('div', { class: 'modal-foot' }, footer) : null,
  ].filter(Boolean));
  if (!dlg.open) dlg.showModal();
  return { close: () => dlg.close(), el: dlg };
}

export function confirmDialog(message, { confirmLabel = 'Confirmar', danger = false } = {}) {
  const dlg = document.getElementById('confirm');
  return new Promise((resolve) => {
    let answer = false;
    const finish = (value) => { answer = value; dlg.close(); };
    dlg.replaceChildren(
      h('div', { class: 'modal-head' }, h('div', {}, h('h2', {}, 'Tem certeza?'), h('p', { class: 'muted' }, message))),
      h('div', { class: 'modal-foot' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => finish(false) }, 'Cancelar'),
        h('button', { class: `btn ${danger ? 'danger' : ''}`.trim(), type: 'button', onclick: () => finish(true) }, confirmLabel)));
    dlg.addEventListener('close', () => resolve(answer), { once: true });
    dlg.showModal();
  });
}
