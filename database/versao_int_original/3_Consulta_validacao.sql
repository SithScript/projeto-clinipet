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
where veterinarios.especialidade_id = 1 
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