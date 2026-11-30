use clinipet;

-- 1. select + where (filtros simples)
select 
    pets.id as Pet_ID, 
    pets.nome as Nome_Pet, 
    pets.peso as Peso 
from pets 
where pets.peso > 10.00;

-- 2. select + where (filtros combinados)
select 
    veterinarios.id as Veterinario_ID,
    veterinarios.nome as Nome_Veterinario,
    veterinarios.crmv as CRMV,
    veterinarios.especialidade_id as Especialidade_ID
from veterinarios 
where veterinarios.especialidade_id = (select id from especialidades where nome = 'Clínico Geral')
   or veterinarios.crmv = 'CRMV-PR 5678';

-- 3. inner join (pets, raças e espécies)
-- explicação: pets conecta com racas (raca_id), e racas conecta com especies (especie_id)
select 
    pets.nome as Nome_Pet, 
    racas.nome as Nome_Raca, 
    especies.nome as Nome_Especie
from pets
inner join racas on pets.raca_id = racas.id
inner join especies on racas.especie_id = especies.id;

-- 4. inner join (consultas, pets e veterinários)
-- explicação: consultas conecta com pets (pet_id) e com veterinarios (veterinario_id)
select 
    consultas.id as Consulta_ID, 
    pets.nome as Nome_Pet, 
    veterinarios.nome as Nome_Veterinario, 
    consultas.data_hora as Data_Hora
from consultas
inner join pets on consultas.pet_id = pets.id
inner join veterinarios on consultas.veterinario_id = veterinarios.id;

-- 5. inner join (contas, tutores e convênios)
-- explicação: contas conecta com tutores (tutor_id) e com convenios (convenio_id)
select 
    contas.id as Conta_ID, 
    tutores.nome as Nome_Tutor, 
    convenios.nome as Nome_Convenio, 
    contas.valor_total as Valor_Total, 
    contas.status_pagamento as Status_Pagamento
from contas
inner join tutores on contas.tutor_id = tutores.id
inner join convenios on contas.convenio_id = convenios.id;

-- 6. left join (tutores e seus pets, mostrando tutores sem pets)
-- explicação: tutores conecta com a tabela intermediária pet_tutores e esta com pets
select 
    tutores.nome as Nome_Tutor, 
    pets.nome as Nome_Pet
from tutores
left join pet_tutores on tutores.id = pet_tutores.tutor_id
left join pets on pet_tutores.pet_id = pets.id;

-- 7. consulta atravessando a tabela associativa n:n
-- explicação: mostra os tutores, seus pets e se são responsáveis financeiros
select 
    tutores.nome as Nome_Tutor, 
    pets.nome as Nome_Pet, 
    pet_tutores.responsavel_financeiro as Responsavel_Financeiro
from tutores
inner join pet_tutores on tutores.id = pet_tutores.tutor_id
inner join pets on pet_tutores.pet_id = pets.id;

-- 8. order by e limit
select 
    pets.nome as Nome_Pet, 
    pets.peso as Peso 
from pets 
order by pets.peso desc 
limit 5;


-- =============================================================================
-- validação da massa de dados (requisitos mínimos do desafio)
-- =============================================================================

-- 9. contagem de registros por tabela x mínimo exigido
-- resultado esperado: coluna Atende = 'sim' em todas as linhas
select 'tutores' as Tabela, count(*) as Total, 8 as Minimo, if(count(*) >= 8, 'sim', 'não') as Atende from tutores
union all select 'pets', count(*), 12, if(count(*) >= 12, 'sim', 'não') from pets
union all select 'especies', count(*), 3, if(count(*) >= 3, 'sim', 'não') from especies
union all select 'racas', count(*), 6, if(count(*) >= 6, 'sim', 'não') from racas
union all select 'veterinarios', count(*), 4, if(count(*) >= 4, 'sim', 'não') from veterinarios
union all select 'consultas', count(*), 15, if(count(*) >= 15, 'sim', 'não') from consultas
union all select 'procedimentos', count(*), 8, if(count(*) >= 8, 'sim', 'não') from procedimentos
union all select 'prescricoes', count(*), 12, if(count(*) >= 12, 'sim', 'não') from prescricoes
union all select 'aplicacoes_vacinas', count(*), 8, if(count(*) >= 8, 'sim', 'não') from aplicacoes_vacinas
union all select 'cirurgias_internacoes (cirurgias)', count(*), 3, if(count(*) >= 3, 'sim', 'não') from cirurgias_internacoes where tipo = 'cirurgia'
union all select 'estoques', count(*), 10, if(count(*) >= 10, 'sim', 'não') from estoques
union all select 'contas', count(*), 10, if(count(*) >= 10, 'sim', 'não') from contas;

-- 10. pets com mais de um tutor (regra 1) e quem é o responsável financeiro
-- resultado esperado: 1 pet (Thor) com 2 tutores, apenas 1 responsável financeiro
select
    pets.nome as Nome_Pet,
    count(pet_tutores.tutor_id) as Total_Tutores,
    sum(pet_tutores.responsavel_financeiro) as Responsaveis_Financeiros
from pets
inner join pet_tutores on pets.id = pet_tutores.pet_id
group by pets.id, pets.nome
having count(pet_tutores.tutor_id) > 1;

-- 11. regra 1: todo pet tem exatamente 1 responsável financeiro
-- resultado esperado: nenhuma linha (zero violações)
select pets.nome as Nome_Pet, sum(pet_tutores.responsavel_financeiro) as Responsaveis_Financeiros
from pets
left join pet_tutores on pets.id = pet_tutores.pet_id
group by pets.id, pets.nome
having coalesce(sum(pet_tutores.responsavel_financeiro), 0) <> 1;

-- 12. tutores sem nenhum pet atendido nos últimos 12 meses
-- resultado esperado: inclui o tutor "Igor Souza (Sem Pet)"
select tutores.nome as Nome_Tutor
from tutores
where not exists (
    select 1
    from pet_tutores
    inner join consultas on consultas.pet_id = pet_tutores.pet_id
    where pet_tutores.tutor_id = tutores.id
      and consultas.data_hora >= date_sub(curdate(), interval 12 month)
);

-- 13. itens de estoque vencidos
-- resultado esperado: exatamente 1 item (Dipirona Gotas)
select estoques.nome_item as Nome_Item, estoques.validade as Validade
from estoques
where estoques.validade < curdate();

-- 14. regra 8: o valor_total da conta confere com procedimentos - desconto do convênio
-- resultado esperado: nenhuma linha (zero divergências)
select
    contas.id as Conta_ID,
    contas.valor_total as Valor_Gravado,
    round(sum(procedimentos.valor) * (1 - coalesce(convenios.percentual_desconto, 0) / 100.0), 2) as Valor_Calculado
from contas
inner join consulta_procedimentos on consulta_procedimentos.consulta_id = contas.consulta_id
inner join procedimentos on procedimentos.id = consulta_procedimentos.procedimento_id
left join convenios on convenios.id = contas.convenio_id
group by contas.id, contas.valor_total, convenios.percentual_desconto
having contas.valor_total <> round(sum(procedimentos.valor) * (1 - coalesce(convenios.percentual_desconto, 0) / 100.0), 2);

-- 15. regra 9: a conta é paga pelo responsável financeiro do pet da consulta
-- resultado esperado: nenhuma linha (zero violações)
select contas.id as Conta_ID
from contas
inner join consultas on consultas.id = contas.consulta_id
left join pet_tutores
    on pet_tutores.pet_id = consultas.pet_id
   and pet_tutores.tutor_id = contas.tutor_id
   and pet_tutores.responsavel_financeiro = 1
where pet_tutores.pet_id is null;

