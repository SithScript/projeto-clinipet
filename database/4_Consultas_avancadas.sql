use clinipet;

-- =============================================================================
-- CRIAÇÃO DAS VIEWS
-- =============================================================================

-- view 1: histórico completo de atendimentos dos pets
-- explicação dos joins:
--   pets -> consultas (consultas do pet)
--   consultas -> veterinarios (veterinário responsável)
--   consultas -> consulta_procedimentos -> procedimentos (procedimentos realizados)
--   consultas -> prescricoes -> estoques (remédios prescritos)
create or replace view vw_historico_atendimentos_pets as
select 
    pets.id as Pet_ID,
    pets.nome as Pet_Nome,
    consultas.id as Consulta_ID,
    consultas.data_hora as Data_Hora,
    veterinarios.nome as Veterinario_Nome,
    consultas.queixa_principal as Queixa_Principal,
    consultas.diagnostico as Diagnostico,
    procedimentos.nome as Procedimento_Nome,
    estoques.nome_item as Medicamento_Prescrito
from pets
inner join consultas on pets.id = consultas.pet_id
inner join veterinarios on consultas.veterinario_id = veterinarios.id
left join consulta_procedimentos on consultas.id = consulta_procedimentos.consulta_id
left join procedimentos on consulta_procedimentos.procedimento_id = procedimentos.id
left join prescricoes on consultas.id = prescricoes.consulta_id
left join estoques on prescricoes.estoque_id = estoques.id;

-- view 2: vacinas com dose prevista para os próximos 30 dias
-- explicação dos joins:
--   aplicacoes_vacinas -> pets (pet vacinado)
--   pets -> pet_tutores -> tutores (tutor responsável financeiro)
--   aplicacoes_vacinas -> estoques (identificação da vacina)
create or replace view vw_vacinas_proximas_vencer as
select 
    pets.id as Pet_ID,
    pets.nome as Pet_Nome,
    tutores.nome as Tutor_Nome,
    tutores.telefone as Tutor_Telefone,
    estoques.nome_item as Vacina_Nome,
    aplicacoes_vacinas.data_proxima_dose as Data_Proxima_Dose
from aplicacoes_vacinas
inner join pets on aplicacoes_vacinas.pet_id = pets.id
inner join pet_tutores on pets.id = pet_tutores.pet_id and pet_tutores.responsavel_financeiro = 1
inner join tutores on pet_tutores.tutor_id = tutores.id
inner join estoques on aplicacoes_vacinas.estoque_id = estoques.id
where aplicacoes_vacinas.data_proxima_dose between curdate() and date_add(curdate(), interval 30 day);


-- =============================================================================
-- CONSULTAS AVANÇADAS
-- =============================================================================

/* 
  pergunta 1 (view): qual o histórico de atendimentos (consultas, procedimentos e medicamentos) de cada pet?
  por que importa: essencial para o veterinário acompanhar o prontuário completo de saúde de cada animal.
  resultado esperado: relação detalhada de todas as consultas, diagnósticos e insumos utilizados por pet.
*/
select * 
from vw_historico_atendimentos_pets
order by Data_Hora desc;

/* 
  pergunta 2: qual o faturamento por veterinário e por especialidade, em ordem decrescente?
  por que importa: permite à gestão da clínica avaliar quais profissionais e áreas geram maior receita.
  resultado esperado: tabela com o nome do veterinário, sua especialidade e a soma total gerada.
  caminho dos joins: consultas -> veterinarios -> especialidades e consultas -> contas
*/
select 
    veterinarios.nome as Veterinario_Nome,
    especialidades.nome as Especialidade_Nome,
    sum(contas.valor_total) as Faturamento_Total
from consultas
inner join veterinarios on consultas.veterinario_id = veterinarios.id
inner join especialidades on veterinarios.especialidade_id = especialidades.id
inner join contas on consultas.id = contas.consulta_id
group by veterinarios.id, veterinarios.nome, especialidades.nome
order by Faturamento_Total desc;

/*
  pergunta 2 (continuação): faturamento por especialidade, em ordem decrescente
  resultado esperado: uma linha por especialidade com a soma das contas dos seus veterinários.
  caminho dos joins: consultas -> veterinarios -> especialidades e consultas -> contas
*/
select
    especialidades.nome as Especialidade_Nome,
    count(distinct veterinarios.id) as Total_Veterinarios,
    count(contas.id) as Total_Contas,
    sum(contas.valor_total) as Faturamento_Total
from consultas
inner join veterinarios on consultas.veterinario_id = veterinarios.id
inner join especialidades on veterinarios.especialidade_id = especialidades.id
inner join contas on consultas.id = contas.consulta_id
group by especialidades.id, especialidades.nome
order by Faturamento_Total desc;

/* 
  pergunta 3 (view): quais vacinas têm dose prevista para os próximos 30 dias, e de quais pets e tutores?
  por que importa: atende ao desejo de receber alertas preventivos para ligar aos tutores e agendar revacinação.
  resultado esperado: lista de pets, contatos dos tutores responsáveis e datas limites das próximas doses.
*/
select * 
from vw_vacinas_proximas_vencer
order by Data_Proxima_Dose asc;

/* 
  pergunta 4: quais os procedimentos mais realizados e a receita gerada por cada um?
  por que importa: ajuda a identificar quais serviços são os mais procurados e rentáveis.
  resultado esperado: nome do procedimento, quantidade realizada e valor obtido, ordenados pelo volume.
  caminho dos joins: procedimentos -> consulta_procedimentos -> consultas
*/
select 
    procedimentos.nome as Procedimento_Nome,
    count(consulta_procedimentos.procedimento_id) as Quantidade_Realizada,
    sum(procedimentos.valor) as Receita_Gerada
from procedimentos
inner join consulta_procedimentos on procedimentos.id = consulta_procedimentos.procedimento_id
inner join consultas on consulta_procedimentos.consulta_id = consultas.id
group by procedimentos.id, procedimentos.nome
having count(consulta_procedimentos.procedimento_id) >= 1
order by Quantidade_Realizada desc, Receita_Gerada desc;

/* 
  pergunta 5: qual a quantidade de pets atendidos por espécie e raça, e quais raças têm mais de 2 atendimentos?
  por que importa: direcionar campanhas de marketing, estoque de ração e insumos específicos.
  resultado esperado: espécie, raça e o somatório de consultas vinculadas, filtrando raças com maior volume.
  caminho dos joins: consultas -> pets -> racas -> especies
*/
select 
    especies.nome as Especie_Nome,
    racas.nome as Raca_Nome,
    count(consultas.id) as Total_Atendimentos
from consultas
inner join pets on consultas.pet_id = pets.id
inner join racas on pets.raca_id = racas.id
inner join especies on racas.especie_id = especies.id
group by especies.id, especies.nome, racas.id, racas.nome
having count(consultas.id) > 2
order by Total_Atendimentos desc;

/*
  pergunta 6: quais medicamentos estão com estoque abaixo do mínimo ou com validade vencida?
  por que importa: evita faltar medicamento e impede o uso de item vencido nas prescrições.
  resultado esperado: medicamentos fora da regra, com o motivo (Vencido, Abaixo do mínimo ou os dois).
  caminho dos joins: consulta direta em estoques (filtrando tipo = 'medicamento')
*/
select
    estoques.id as Estoque_ID,
    estoques.nome_item as Nome_Item,
    estoques.quantidade as Quantidade,
    estoques.quantidade_minima as Quantidade_Minima,
    estoques.validade as Validade,
    case
        when estoques.validade < curdate() and estoques.quantidade < estoques.quantidade_minima then 'Vencido e abaixo do mínimo'
        when estoques.validade < curdate() then 'Vencido'
        else 'Abaixo do mínimo'
    end as Situacao
from estoques
where estoques.tipo = 'medicamento'
  and (estoques.quantidade < estoques.quantidade_minima or estoques.validade < curdate())
order by estoques.validade asc;


-- =============================================================================
-- CONSULTAS EXTRAS (além das 6 perguntas do desafio)
-- =============================================================================

/*
  extra 1: quais tutores possuem os maiores gastos com atendimentos veterinários?
  por que importa: identifica quem mais usa a clínica, para programas de fidelidade.
  resultado esperado: nome do tutor, quantidade de consultas e valor total gasto.
  caminho dos joins: tutores -> pet_tutores -> pets -> consultas -> contas
*/
select
    tutores.id as Tutor_ID,
    tutores.nome as Tutor_Nome,
    count(distinct consultas.id) as Total_Consultas,
    sum(contas.valor_total) as Total_Gasto
from tutores
inner join pet_tutores on tutores.id = pet_tutores.tutor_id
inner join pets on pet_tutores.pet_id = pets.id
inner join consultas on pets.id = consultas.pet_id
inner join contas on consultas.id = contas.consulta_id
group by tutores.id, tutores.nome
order by Total_Gasto desc;

/*
  extra 2: quais itens (medicamentos e vacinas) estão com menos de 10 unidades?
  por que importa: lista de reposição por urgência, independentemente do mínimo de cada item.
  resultado esperado: nome do item, quantidade disponível e situação do estoque.
*/
select
    estoques.id as Estoque_ID,
    estoques.nome_item as Nome_Item,
    estoques.quantidade as Quantidade_Disponivel,
    case
        when estoques.quantidade <= 3 then 'Estoque Crítico'
        when estoques.quantidade <= 5 then 'Estoque Baixo'
        else 'Atenção para Reposição'
    end as Situacao_Estoque
from estoques
where estoques.quantidade < 10
order by estoques.quantidade asc;
