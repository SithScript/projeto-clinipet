-- =============================================================================
-- CliniPet - DDL (versão UUID)
-- Todas as chaves primárias e estrangeiras são CHAR(36) (UUID).
-- Requer MySQL 8.0.13+ (valor padrão por expressão: default (uuid())).
-- A versão original com INT AUTO_INCREMENT está em database/versao_int_original/.
-- =============================================================================

-- criando o banco de dados
create database if not exists clinipet;
use clinipet;

-- desativar temporariamente checagem de fk para facilitar recriações/testes
set foreign_key_checks = 0;

drop table if exists contas;
drop table if exists itens_prescricoes;
drop table if exists prescricoes;
drop table if exists aplicacoes_vacinas;
drop table if exists vacinas;
drop table if exists cirurgias_internacoes;
drop table if exists consulta_procedimentos;
drop table if exists consultas;
drop table if exists estoques;
drop table if exists procedimentos;
drop table if exists pet_tutores;
drop table if exists pets;
drop table if exists racas;
drop table if exists especies;
drop table if exists veterinarios;
drop table if exists especialidades;
drop table if exists convenios;
drop table if exists tutores;

set foreign_key_checks = 1;

-- 1. especialidades
create table especialidades (
    id char(36) primary key default (uuid()),
    nome varchar(100) not null unique
);

-- 2. veterinarios
create table veterinarios (
    id char(36) primary key default (uuid()),
    nome varchar(150) not null,
    crmv varchar(20) not null unique,
    especialidade_id char(36) not null,
    constraint fk_veterinario_especialidade foreign key (especialidade_id) references especialidades(id)
);

-- 3. especies
create table especies (
    id char(36) primary key default (uuid()),
    nome varchar(50) not null unique
);

-- 4. racas
create table racas (
    id char(36) primary key default (uuid()),
    nome varchar(50) not null,
    especie_id char(36) not null,
    constraint fk_raca_especie foreign key (especie_id) references especies(id)
);

-- 5. tutores
create table tutores (
    id char(36) primary key default (uuid()),
    nome varchar(150) not null,
    cpf varchar(14) not null unique,
    telefone varchar(20) not null,
    email varchar(100) unique
);

-- 6. pets
create table pets (
    id char(36) primary key default (uuid()),
    nome varchar(100) not null,
    raca_id char(36) not null,
    data_nascimento date not null,
    peso decimal(5,2) not null,
    constraint fk_pet_raca foreign key (raca_id) references racas(id)
);

-- 7. tabela associativa n:n (pets <-> tutores)
create table pet_tutores (
    pet_id char(36) not null,
    tutor_id char(36) not null,
    responsavel_financeiro boolean not null default false,
    primary key (pet_id, tutor_id),
    constraint fk_pet_tutor_pet foreign key (pet_id) references pets(id) on delete cascade,
    constraint fk_pet_tutor_tutor foreign key (tutor_id) references tutores(id) on delete cascade
);

-- 8. estoque (medicamentos e vacinas)
create table estoques (
    id char(36) primary key default (uuid()),
    nome_item varchar(150) not null,
    tipo enum('medicamento', 'vacina') not null,
    quantidade int not null,
    quantidade_minima int not null default 5,
    validade date not null
);

-- 9. consultas
create table consultas (
    id char(36) primary key default (uuid()),
    pet_id char(36) not null,
    veterinario_id char(36) not null,
    data_hora datetime not null,
    queixa_principal text not null,
    diagnostico text,
    constraint fk_consulta_pet foreign key (pet_id) references pets(id),
    constraint fk_consulta_veterinario foreign key (veterinario_id) references veterinarios(id)
);

-- 10. procedimentos
create table procedimentos (
    id char(36) primary key default (uuid()),
    nome varchar(100) not null,
    valor decimal(10,2) not null
);

-- tabela associativa consulta <-> procedimentos
create table consulta_procedimentos (
    consulta_id char(36) not null,
    procedimento_id char(36) not null,
    primary key (consulta_id, procedimento_id),
    constraint fk_cp_consulta foreign key (consulta_id) references consultas(id) on delete cascade,
    constraint fk_cp_procedimento foreign key (procedimento_id) references procedimentos(id)
);

-- 11. prescricoes
create table prescricoes (
    id char(36) primary key default (uuid()),
    consulta_id char(36) not null,
    estoque_id char(36) not null,
    dose varchar(50) not null,
    frequencia varchar(50) not null,
    duracao varchar(50) not null,
    constraint fk_prescricao_consulta foreign key (consulta_id) references consultas(id) on delete cascade,
    constraint fk_prescricao_estoque foreign key (estoque_id) references estoques(id)
);

-- 12. aplicacoes de vacinas
create table aplicacoes_vacinas (
    id char(36) primary key default (uuid()),
    pet_id char(36) not null,
    estoque_id char(36) not null,
    lote varchar(50) not null,
    data_aplicacao date not null,
    data_proxima_dose date not null,
    constraint fk_aplicacao_pet foreign key (pet_id) references pets(id),
    constraint fk_aplicacao_estoque foreign key (estoque_id) references estoques(id)
);

-- 13. cirurgias e internacoes
create table cirurgias_internacoes (
    id char(36) primary key default (uuid()),
    pet_id char(36) not null,
    veterinario_id char(36) not null,
    tipo enum('cirurgia', 'internacao') not null,
    data_entrada datetime not null,
    data_saida datetime,
    observacoes text,
    constraint fk_cirurg_pet foreign key (pet_id) references pets(id),
    constraint fk_cirurg_vet foreign key (veterinario_id) references veterinarios(id)
);

-- 14. convenios
create table convenios (
    id char(36) primary key default (uuid()),
    nome varchar(100) not null,
    percentual_desconto decimal(5,2) not null
);

-- 15. contas / faturamento
create table contas (
    id char(36) primary key default (uuid()),
    consulta_id char(36) not null unique,
    tutor_id char(36) not null,
    convenio_id char(36) null,
    valor_total decimal(10,2) not null,
    forma_pagamento enum('dinheiro', 'cartao credito', 'cartao debito', 'pix') not null,
    status_pagamento enum('pago', 'pendente') not null default 'pendente',
    constraint fk_conta_consulta foreign key (consulta_id) references consultas(id),
    constraint fk_conta_tutor foreign key (tutor_id) references tutores(id),
    constraint fk_conta_convenio foreign key (convenio_id) references convenios(id)
);