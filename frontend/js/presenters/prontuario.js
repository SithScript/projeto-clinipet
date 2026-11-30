// PRESENTER: prontuário do pet (dados, tutores N:N e histórico vindo da view vw_historico_atendimentos_pets)
import { api, clearCache, listCached } from '../model.js';
import { badge, confirmDialog, emptyState, fmtDate, fmtDateTime, h, icon, openModal, toast } from '../view.js';

function idade(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const now = new Date();
  let months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) - (now.getDate() < d ? 1 : 0);
  months = Math.max(months, 0);
  const years = Math.floor(months / 12);
  if (years >= 1) return `${years} ${years === 1 ? 'ano' : 'anos'}`;
  return `${months} ${months === 1 ? 'mês' : 'meses'}`;
}

export async function openProntuario(pet, lookup) {
  const raca = lookup.find('racas', pet.raca_id);
  const especie = lookup.name('especies', raca?.especie_id);
  const body = h('div', {}, h('div', { class: 'skeleton' }));
  openModal({ title: pet.nome, subtitle: `Prontuário · ${raca?.nome ?? '—'} (${especie})`, wide: true, body });

  async function act(fn, message) {
    try {
      await fn();
      clearCache();
      toast(message);
      await render();
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  async function render() {
    let tutoresDoPet, historico, todosTutores;
    try {
      [tutoresDoPet, historico, todosTutores] = await Promise.all([
        api.get(`/pets/${pet.id}/tutores`),
        api.get(`/relatorios/historico-pets?pet_id=${pet.id}`),
        listCached('/tutores'),
      ]);
    } catch (error) {
      body.replaceChildren(emptyState('Não foi possível carregar o prontuário', error.message));
      return;
    }

    const visits = new Map();
    for (const r of historico) {
      let v = visits.get(r.Consulta_ID);
      if (!v) { v = { ...r, procs: new Set(), meds: new Set() }; visits.set(r.Consulta_ID, v); }
      if (r.Procedimento_Nome) v.procs.add(r.Procedimento_Nome);
      if (r.Medicamento_Prescrito) v.meds.add(r.Medicamento_Prescrito);
    }

    const hero = h('div', { class: 'pet-hero' },
      h('div', {}, h('small', {}, 'Espécie / raça'), h('b', {}, `${especie} · ${raca?.nome ?? '—'}`)),
      h('div', {}, h('small', {}, 'Nascimento'), h('b', {}, `${fmtDate(pet.data_nascimento)} (${idade(pet.data_nascimento)})`)),
      h('div', {}, h('small', {}, 'Peso'), h('b', {}, `${Number(pet.peso).toLocaleString('pt-BR')} kg`)),
      h('div', {}, h('small', {}, 'Atendimentos'), h('b', {}, String(visits.size))));

    const disponiveis = todosTutores.filter((t) => !tutoresDoPet.some((x) => x.id === t.id));
    const select = h('select', { 'aria-label': 'Tutor a vincular' }, h('option', { value: '' }, 'Vincular outro tutor…'),
      disponiveis.map((t) => h('option', { value: t.id }, `${t.nome} · ${t.cpf}`)));
    const resp = h('input', { type: 'checkbox', id: 'novo-resp' });
    const tutoresSection = h('section', { style: 'margin-bottom:26px' },
      h('p', { class: 'section-title' }, 'Tutores'),
      h('div', { class: 'list' }, tutoresDoPet.map((t) => h('div', { class: 'item' },
        h('div', {}, h('strong', {}, t.nome), h('small', {}, `${t.telefone}${t.email ? ` · ${t.email}` : ''}`)),
        h('div', { class: 'actions' },
          t.responsavel_financeiro
            ? badge('Responsável financeiro')
            : h('button', { class: 'btn ghost sm', type: 'button', onclick: () => act(() => api.put(`/pets/${pet.id}/tutores/${t.id}`, { responsavel_financeiro: true }), 'Responsável financeiro atualizado') }, 'Tornar responsável'),
          h('button', { class: 'icon-btn danger', type: 'button', 'aria-label': `Desvincular ${t.nome}`, onclick: async () => {
            if (await confirmDialog(`Desvincular ${t.nome} deste pet?`, { confirmLabel: 'Desvincular', danger: true })) {
              act(() => api.del(`/pets/${pet.id}/tutores/${t.id}`), 'Tutor desvinculado');
            }
          } }, icon('x', 16)))))),
      disponiveis.length > 0 && h('div', { class: 'actions', style: 'margin-top:14px' }, h('div', { style: 'flex:1;min-width:220px' }, select),
        h('label', { class: 'actions', style: 'font-size:13px;color:var(--ink-2)' }, resp, 'Responsável financeiro'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => {
          if (!select.value) { toast('Selecione um tutor para vincular', 'error'); return; }
          act(() => api.post(`/pets/${pet.id}/tutores`, { tutor_id: select.value, responsavel_financeiro: resp.checked }), 'Tutor vinculado');
        } }, icon('plus', 14), 'Vincular')));

    const historicoSection = h('section', {},
      h('p', { class: 'section-title' }, 'Histórico de atendimentos'),
      visits.size === 0 ? emptyState('Nenhum atendimento registrado') : [...visits.values()].map((v) => h('div', { class: 'visit' },
        h('div', { class: 'visit-top' }, h('strong', {}, fmtDateTime(v.Data_Hora)), h('span', { class: 'muted' }, v.Veterinario_Nome)),
        h('div', {}, h('span', {}, v.Queixa_Principal), v.Diagnostico && h('span', { class: 'muted' }, ` → ${v.Diagnostico}`)),
        h('div', { class: 'chips' },
          [...v.procs].map((p) => badge(p, 'plain')),
          [...v.meds].map((m) => badge(m, 'gold'))))));

    body.replaceChildren(hero, tutoresSection, historicoSection);
  }

  await render();
}
