<div align="center">

<img src="docs/assets/logo.png" alt="CliniPet - Clínica Veterinária" width="280" />

# CliniPet

### Banco de Dados para uma Clínica Veterinária

**Modelagem relacional em MySQL, scripts DDL e DML, consultas de validação, views e consultas avançadas.**
*Com uma API REST em TypeScript e um painel web como acréscimo. Roda sem instalar servidor de banco: o banco local já vem embutido.*

![MySQL](https://img.shields.io/badge/MySQL_8-0D9488?style=for-the-badge&logo=mysql&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite_local-FF6448?style=for-the-badge&logo=sqlite&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-F59E0B?style=for-the-badge&logo=databricks&logoColor=white)
![3FN](https://img.shields.io/badge/Normalização-3FN-0D9488?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-FF6448?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-F59E0B?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-0D9488?style=for-the-badge&logo=vitest&logoColor=white)

[Banco de dados](#-núcleo-banco-de-dados-scripts-sql) · [Consultas avançadas](#-consultas-avançadas) · [Como executar](#-como-executar) · [API](#-documentação-dos-endpoints) · [Front-end](#-front-end-acréscimo)

</div>

---

<div align="center">

<img src="docs/screenshots/painel.png" alt="Painel da CliniPet" width="92%" />

</div>

## 📑 Índice

1. [Sobre o projeto](#-sobre-o-projeto)
2. [Regras de negócio](#-regras-de-negócio)
3. [Modelo de dados](#-modelo-de-dados)
4. [Núcleo: banco de dados e scripts SQL](#-núcleo-banco-de-dados-scripts-sql)
   - [DDL](#1-ddl--estrutura-do-banco) · [DML](#2-dml--massa-de-dados) · [Consultas de validação](#3-consultas-de-validação) · [Consultas avançadas](#-consultas-avançadas)
5. [Back-end (acréscimo)](#-back-end-acréscimo)
6. [Front-end (acréscimo)](#-front-end-acréscimo)
7. [Como executar](#-como-executar)
8. [Variáveis de ambiente](#-variáveis-de-ambiente)
9. [Documentação dos endpoints](#-documentação-dos-endpoints)
10. [Testes automatizados](#-testes-automatizados)
11. [Estrutura do repositório](#-estrutura-do-repositório)
12. [Autor e licença](#-autor-e-licença)

---

## 🎯 Sobre o projeto

**Problema.** Na CliniPet, o prontuário é o coração do atendimento, mas hoje ele está em fichas de papel e o histórico dos animais se perde. Faltam um cadastro confiável de tutores e pets, alertas de vacinas, controle de estoque e visão do faturamento.

**Domínio.** Clínica veterinária que atende cães, gatos, aves e pequenos animais, com consultas, vacinas, exames, cirurgias e banho e tosa.

**Objetivo.** Projetar e implementar o **banco de dados relacional** da clínica: modelo normalizado, estrutura (DDL), massa de dados (DML), consultas de validação, **views** e **consultas analíticas** que respondem às perguntas do cliente.

> **⭐ O foco deste projeto é o Banco de Dados.** Todo o restante parte dele.

| Parte | Papel | Onde |
|-------|-------|------|
| ⭐ **Banco de dados** | Objetivo central: DDL, DML, validação, views e consultas avançadas | [`database/`](database/) |
| API REST | Acréscimo: expõe o banco por HTTP, com validação e testes | [`src/`](src/) |
| Front-end | Acréscimo: painel web minimalista que consome a API | [`frontend/`](frontend/) |

### Entregáveis do desafio

| Entregável | Situação | Onde está |
|------------|:--------:|-----------|
| Modelo relacional normalizado (3FN) | ✅ | [Modelo de dados](#-modelo-de-dados) |
| **DDL** (criação das tabelas, chaves e restrições) | ✅ | [`1_ddl.sql`](database/1_ddl.sql) · [ver no README](#1-ddl--estrutura-do-banco) |
| **DML** (massa de dados mínima exigida) | ✅ | [`2_dml.sql`](database/2_dml.sql) · [ver no README](#2-dml--massa-de-dados) |
| **Consultas de validação** | ✅ | [`3_Consulta_validacao.sql`](database/3_Consulta_validacao.sql) · [ver no README](#3-consultas-de-validação) |
| **Consultas avançadas**: as 6 perguntas do cliente (1 e 3 por **view**) | ✅ | [`4_Consultas_avancadas.sql`](database/4_Consultas_avancadas.sql) · [ver no README](#-consultas-avançadas) |
| Back-end e front-end | ➕ acréscimo | [`src/`](src/) · [`frontend/`](frontend/) |

---

## 📋 Regras de negócio

**A história (cliente: Dr. Rafael Moreira, sócio-fundador).** Os tutores trazem seus pets. Cada pet tem nome, espécie, raça, data de nascimento e peso. Um tutor tem vários pets e, às vezes, um pet tem mais de um tutor (um casal que se separou e divide a guarda, por exemplo); nesse caso é preciso saber quem é o **responsável financeiro**. Os veterinários têm CRMV e especialidade e realizam consultas, com data, queixa principal e diagnóstico. Em uma consulta podem ser feitos vários procedimentos, cada um com um valor, e prescritos medicamentos, com dose, frequência e duração. A clínica controla vacinas (lote, data e data prevista da próxima dose), internações e cirurgias, estoque de medicamentos e vacinas (quantidade e validade) e faturamento, com convênios pet que cobrem parte do valor.

| # | Regra |
|:-:|-------|
| 1 | Cada pet pertence a um ou mais tutores; um deles é o responsável financeiro. |
| 2 | Cada pet tem espécie e raça; a raça pertence a uma espécie. |
| 3 | Veterinários possuem CRMV único e especialidade. |
| 4 | Uma consulta é de um pet, com um veterinário, e pode ter vários procedimentos e vários medicamentos prescritos. |
| 5 | Vacinas aplicadas registram lote, data e data da próxima dose. |
| 6 | Cirurgias e internações têm entrada, saída e veterinário responsável. |
| 7 | Medicamentos e vacinas têm estoque com quantidade e validade. |
| 8 | A conta do atendimento soma procedimentos e medicamentos, aplicando o desconto do convênio, se houver. |
| 9 | A conta é paga pelo tutor responsável financeiro. |

**Desejos do cliente:** ver o histórico completo de um pet · receber a lista de vacinas a vencer nos próximos 30 dias · saber o faturamento por veterinário e por especialidade · controlar o estoque baixo e os itens vencidos · entender quais espécies e raças mais frequentam a clínica.

---

## 🧩 Modelo de dados

O banco `clinipet` tem **16 tabelas** (14 entidades e 2 tabelas associativas N:N), normalizadas até a **3FN**. Todos os identificadores são **UUID** (`CHAR(36)`).

```mermaid
erDiagram
    ESPECIALIDADES ||--o{ VETERINARIOS : "classifica"
    ESPECIES ||--o{ RACAS : "agrupa"
    RACAS ||--o{ PETS : "define"
    PETS ||--o{ PET_TUTORES : "tem"
    TUTORES ||--o{ PET_TUTORES : "responde por"
    PETS ||--o{ CONSULTAS : "recebe"
    VETERINARIOS ||--o{ CONSULTAS : "realiza"
    CONSULTAS ||--o{ CONSULTA_PROCEDIMENTOS : "executa"
    PROCEDIMENTOS ||--o{ CONSULTA_PROCEDIMENTOS : "é executado em"
    CONSULTAS ||--o{ PRESCRICOES : "gera"
    ESTOQUES ||--o{ PRESCRICOES : "fornece"
    PETS ||--o{ APLICACOES_VACINAS : "recebe"
    ESTOQUES ||--o{ APLICACOES_VACINAS : "fornece"
    PETS ||--o{ CIRURGIAS_INTERNACOES : "passa por"
    VETERINARIOS ||--o{ CIRURGIAS_INTERNACOES : "responsável"
    CONSULTAS ||--o| CONTAS : "gera"
    TUTORES ||--o{ CONTAS : "paga"
    CONVENIOS |o--o{ CONTAS : "desconta"

    ESPECIALIDADES {
        char id PK
        varchar nome UK
    }
    VETERINARIOS {
        char id PK
        varchar nome
        varchar crmv UK
        char especialidade_id FK
    }
    ESPECIES {
        char id PK
        varchar nome UK
    }
    RACAS {
        char id PK
        varchar nome
        char especie_id FK
    }
    TUTORES {
        char id PK
        varchar nome
        varchar cpf UK
        varchar telefone
        varchar email UK
    }
    PETS {
        char id PK
        varchar nome
        char raca_id FK
        date data_nascimento
        decimal peso
    }
    PET_TUTORES {
        char pet_id PK, FK
        char tutor_id PK, FK
        boolean responsavel_financeiro
    }
    ESTOQUES {
        char id PK
        varchar nome_item
        enum tipo "medicamento | vacina"
        int quantidade
        int quantidade_minima
        date validade
    }
    CONSULTAS {
        char id PK
        char pet_id FK
        char veterinario_id FK
        datetime data_hora
        text queixa_principal
        text diagnostico
    }
    PROCEDIMENTOS {
        char id PK
        varchar nome
        decimal valor
    }
    CONSULTA_PROCEDIMENTOS {
        char consulta_id PK, FK
        char procedimento_id PK, FK
    }
    PRESCRICOES {
        char id PK
        char consulta_id FK
        char estoque_id FK
        varchar dose
        varchar frequencia
        varchar duracao
    }
    APLICACOES_VACINAS {
        char id PK
        char pet_id FK
        char estoque_id FK
        varchar lote
        date data_aplicacao
        date data_proxima_dose
    }
    CIRURGIAS_INTERNACOES {
        char id PK
        char pet_id FK
        char veterinario_id FK
        enum tipo "cirurgia | internacao"
        datetime data_entrada
        datetime data_saida
        text observacoes
    }
    CONVENIOS {
        char id PK
        varchar nome
        decimal percentual_desconto
    }
    CONTAS {
        char id PK
        char consulta_id FK, UK
        char tutor_id FK
        char convenio_id FK
        decimal valor_total
        enum forma_pagamento
        enum status_pagamento
    }
```

### Dicionário das tabelas

| Tabela | Papel | Chaves e restrições |
|--------|-------|---------------------|
| `especialidades` | Áreas de atuação dos veterinários | PK `id` · `nome` único |
| `veterinarios` | Equipe clínica | PK `id` · `crmv` único · FK `especialidade_id` |
| `especies` | Cão, gato, ave | PK `id` · `nome` único |
| `racas` | Raças de cada espécie | PK `id` · FK `especie_id` |
| `tutores` | Responsáveis pelos pets | PK `id` · `cpf` e `email` únicos |
| `pets` | Pacientes | PK `id` · FK `raca_id` |
| `pet_tutores` | **N:N** pet ↔ tutor, com `responsavel_financeiro` | PK composta (`pet_id`, `tutor_id`) · FKs com `ON DELETE CASCADE` |
| `estoques` | Medicamentos e vacinas | PK `id` · `tipo` ENUM · `quantidade_minima` com padrão 5 · `validade` |
| `consultas` | Atendimentos | PK `id` · FKs `pet_id`, `veterinario_id` |
| `procedimentos` | Catálogo de serviços com valor | PK `id` |
| `consulta_procedimentos` | **N:N** consulta ↔ procedimento | PK composta · `ON DELETE CASCADE` na consulta |
| `prescricoes` | Medicamentos receitados em uma consulta | PK `id` · FKs `consulta_id` (cascade), `estoque_id` |
| `aplicacoes_vacinas` | Vacinas aplicadas, com lote e próxima dose | PK `id` · FKs `pet_id`, `estoque_id` |
| `cirurgias_internacoes` | Cirurgias e internações | PK `id` · `tipo` ENUM · FKs `pet_id`, `veterinario_id` · `data_saida` opcional |
| `convenios` | Planos que cobrem parte do valor | PK `id` · `percentual_desconto` |
| `contas` | Faturamento, uma por consulta | PK `id` · `consulta_id` **único** · FKs `tutor_id`, `convenio_id` (opcional) · ENUMs de pagamento |

### Decisões de modelagem

- **UUID em todas as chaves.** Identificadores difíceis de adivinhar e independentes de sequência. O banco mantém `default (uuid())` como reserva e a API gera o UUID antes do `INSERT`. Exige **MySQL 8.0.13+**.
- **Relacionamentos N:N com tabela associativa.** `pet_tutores` guarda o atributo do relacionamento (`responsavel_financeiro`); as PKs compostas impedem vínculos duplicados.
- **Raça → Espécie em tabelas separadas (3FN).** O pet guarda só `raca_id`; a espécie é derivada, então não existe "Persa" cadastrado como cão.
- **Estoque unificado.** Medicamentos e vacinas compartilham `estoques` (coluna `tipo`), e prescrições e aplicações apontam para a mesma tabela.
- **Uma conta por consulta.** `contas.consulta_id` é `UNIQUE`; o convênio é opcional (`convenio_id` nulo).
- **Integridade no banco.** Nenhuma FK depende da aplicação: excluir um pet remove seus vínculos de tutor (`CASCADE`), mas é impossível apagar quem tem consultas ou contas (`RESTRICT`).
- **Datas relativas no seed.** As validades do estoque (exceto a do item vencido de propósito) e três datas de próxima dose usam `curdate()`, para a demonstração continuar válida em qualquer data de execução.

---

## 🗄️ Núcleo: banco de dados (scripts SQL)

Os 4 scripts da pasta [`database/`](database/) devem ser executados **nesta ordem**:

| Ordem | Arquivo | O que faz |
|:-----:|---------|-----------|
| 1 | [`1_ddl.sql`](database/1_ddl.sql) | **DDL.** Cria o banco e as 16 tabelas. Reexecutável (`DROP TABLE IF EXISTS`). |
| 2 | [`2_dml.sql`](database/2_dml.sql) | **DML.** Popula o banco com a massa de dados do desafio. |
| 3 | [`3_Consulta_validacao.sql`](database/3_Consulta_validacao.sql) | **Validação.** 15 consultas que provam o modelo e a massa de dados. |
| 4 | [`4_Consultas_avancadas.sql`](database/4_Consultas_avancadas.sql) | **Analítico.** 2 views e as 6 perguntas do cliente, mais 2 extras. |

### 1. DDL · estrutura do banco

Cria o banco, as tabelas, as chaves primárias e estrangeiras (todas `CHAR(36)`), as restrições `UNIQUE` / `NOT NULL` / `DEFAULT`, os `ENUM` e o `ON DELETE CASCADE` das tabelas associativas.

<details>
<summary><b>Ver o script completo · <code>database/1_ddl.sql</code></b></summary>

```sql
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

```

</details>

### 2. DML · massa de dados

O desafio pede uma quantidade mínima de registros. O script entrega todos os mínimos, inclusive **1 pet com dois tutores** (Thor), **1 item de estoque vencido** (Dipirona Gotas) e **1 tutor sem pets** (Igor Souza).

| Tabela | Mínimo exigido | Entregue | Observação |
|--------|:--------------:|:--------:|------------|
| `tutores` | 8 | 9 | inclui 1 tutor sem pets |
| `pets` | 12 | 12 | Thor tem 2 tutores (1 responsável financeiro) |
| `especies` | 3 | 3 | Cão, Gato, Ave |
| `racas` | 6 | 6 | 2 por espécie |
| `veterinarios` | 4 | 4 | clínico geral, dermatologia, cardiologia, ortopedia |
| `consultas` | 15 | 15 | |
| `procedimentos` | 8 | 8 | |
| `prescricoes` | 12 | 12 | |
| `aplicacoes_vacinas` | 8 | 8 | 3 com próxima dose nos próximos 30 dias |
| `cirurgias_internacoes` | 3 cirurgias | 3 cirurgias + 1 internação | |
| `estoques` | 10 | 10 | exatamente 1 vencido |
| `contas` | 10 | 10 | valores conferem com os procedimentos e convênios |

<details>
<summary><b>Ver o script completo · <code>database/2_dml.sql</code></b></summary>

```sql
use clinipet;

-- ids no formato <tabela>-0000-4000-8000-<sequência>, ex.: pets 6 -> 00000006-0000-4000-8000-000000000001
-- (tabela: 1 especialidades, 2 veterinarios, 3 especies, 4 racas, 5 tutores, 6 pets, 8 estoques,
--  9 consultas, 10 procedimentos, 11 prescricoes, 12 aplicacoes_vacinas, 13 cirurgias_internacoes,
--  14 convenios, 15 contas)

-- ATENÇÃO: as validades do estoque (exceto a Dipirona, vencida de propósito) e 3 datas de próxima dose de vacina
-- são RELATIVAS a curdate(). Assim a massa de dados continua demonstrando "1 item vencido" e
-- "vacinas nos próximos 30 dias" em qualquer data em que o script for executado.

-- 1. especialidades
insert into especialidades (id, nome) values
('00000001-0000-4000-8000-000000000001', 'Clínico Geral'),
('00000001-0000-4000-8000-000000000002', 'Dermatologia'),
('00000001-0000-4000-8000-000000000003', 'Cardiologia'),
('00000001-0000-4000-8000-000000000004', 'Ortopedia');

-- 2. veterinarios
insert into veterinarios (id, nome, crmv, especialidade_id) values
('00000002-0000-4000-8000-000000000001', 'Dr. Rafael Moreira', 'CRMV-PR 1234', '00000001-0000-4000-8000-000000000001'),
('00000002-0000-4000-8000-000000000002', 'Dra. Camila Souza', 'CRMV-PR 5678', '00000001-0000-4000-8000-000000000002'),
('00000002-0000-4000-8000-000000000003', 'Dr. Lucas Mendes', 'CRMV-PR 9012', '00000001-0000-4000-8000-000000000003'),
('00000002-0000-4000-8000-000000000004', 'Dra. Juliana Alves', 'CRMV-PR 3456', '00000001-0000-4000-8000-000000000004');

-- 3. especies
insert into especies (id, nome) values
('00000003-0000-4000-8000-000000000001', 'Cão'),
('00000003-0000-4000-8000-000000000002', 'Gato'),
('00000003-0000-4000-8000-000000000003', 'Ave');

-- 4. racas
insert into racas (id, nome, especie_id) values
('00000004-0000-4000-8000-000000000001', 'Labrador', '00000003-0000-4000-8000-000000000001'),
('00000004-0000-4000-8000-000000000002', 'Poodle', '00000003-0000-4000-8000-000000000001'),
('00000004-0000-4000-8000-000000000003', 'Siamês', '00000003-0000-4000-8000-000000000002'),
('00000004-0000-4000-8000-000000000004', 'Persa', '00000003-0000-4000-8000-000000000002'),
('00000004-0000-4000-8000-000000000005', 'Calopsita', '00000003-0000-4000-8000-000000000003'),
('00000004-0000-4000-8000-000000000006', 'Canário', '00000003-0000-4000-8000-000000000003');

-- 5. tutores
insert into tutores (id, nome, cpf, telefone, email) values
('00000005-0000-4000-8000-000000000001', 'Ana Clara Lima', '111.222.333-44', '(41) 98888-1111', 'ana.lima@email.com'),
('00000005-0000-4000-8000-000000000002', 'Bruno Rocha', '222.333.444-55', '(41) 98888-2222', 'bruno.rocha@email.com'),
('00000005-0000-4000-8000-000000000003', 'Carla Dias', '333.444.555-66', '(41) 98888-3333', 'carla.dias@email.com'),
('00000005-0000-4000-8000-000000000004', 'Diego Martins', '444.555.666-77', '(41) 98888-4444', 'diego.martins@email.com'),
('00000005-0000-4000-8000-000000000005', 'Eliane Farias', '555.666.777-88', '(41) 98888-5555', 'eliane.farias@email.com'),
('00000005-0000-4000-8000-000000000006', 'Felipe Cardoso', '666.777.888-99', '(41) 98888-6666', 'felipe.cardoso@email.com'),
('00000005-0000-4000-8000-000000000007', 'Gabriel Nunes', '777.888.999-00', '(41) 98888-7777', 'gabriel.nunes@email.com'),
('00000005-0000-4000-8000-000000000008', 'Heloisa Ramos', '888.999.000-11', '(41) 98888-8888', 'heloisa.ramos@email.com'),
('00000005-0000-4000-8000-000000000009', 'Igor Souza (Sem Pet)', '999.000.111-22', '(41) 98888-9999', 'igor.souza@email.com');

-- 6. pets
insert into pets (id, nome, raca_id, data_nascimento, peso) values
('00000006-0000-4000-8000-000000000001', 'Thor', '00000004-0000-4000-8000-000000000001', '2020-05-10', 30.50),
('00000006-0000-4000-8000-000000000002', 'Mel', '00000004-0000-4000-8000-000000000002', '2021-02-15', 8.20),
('00000006-0000-4000-8000-000000000003', 'Luna', '00000004-0000-4000-8000-000000000003', '2019-11-20', 4.10),
('00000006-0000-4000-8000-000000000004', 'Simba', '00000004-0000-4000-8000-000000000004', '2022-07-01', 5.00),
('00000006-0000-4000-8000-000000000005', 'Pipoca', '00000004-0000-4000-8000-000000000005', '2023-01-10', 0.10),
('00000006-0000-4000-8000-000000000006', 'Bolt', '00000004-0000-4000-8000-000000000001', '2021-08-12', 28.00),
('00000006-0000-4000-8000-000000000007', 'Nina', '00000004-0000-4000-8000-000000000002', '2018-05-05', 7.50),
('00000006-0000-4000-8000-000000000008', 'Bela', '00000004-0000-4000-8000-000000000003', '2020-10-10', 3.80),
('00000006-0000-4000-8000-000000000009', 'Bob', '00000004-0000-4000-8000-000000000004', '2022-03-22', 4.50),
('00000006-0000-4000-8000-00000000000a', 'Zeca', '00000004-0000-4000-8000-000000000005', '2023-04-15', 0.09),
('00000006-0000-4000-8000-00000000000b', 'Zeus', '00000004-0000-4000-8000-000000000001', '2019-12-01', 32.00),
('00000006-0000-4000-8000-00000000000c', 'Lola', '00000004-0000-4000-8000-000000000002', '2021-06-18', 9.00);

-- 7. relacionamento pet-tutor
insert into pet_tutores (pet_id, tutor_id, responsavel_financeiro) values
('00000006-0000-4000-8000-000000000001', '00000005-0000-4000-8000-000000000001', true),
('00000006-0000-4000-8000-000000000001', '00000005-0000-4000-8000-000000000002', false),
('00000006-0000-4000-8000-000000000002', '00000005-0000-4000-8000-000000000002', true),
('00000006-0000-4000-8000-000000000003', '00000005-0000-4000-8000-000000000003', true),
('00000006-0000-4000-8000-000000000004', '00000005-0000-4000-8000-000000000004', true),
('00000006-0000-4000-8000-000000000005', '00000005-0000-4000-8000-000000000005', true),
('00000006-0000-4000-8000-000000000006', '00000005-0000-4000-8000-000000000006', true),
('00000006-0000-4000-8000-000000000007', '00000005-0000-4000-8000-000000000007', true),
('00000006-0000-4000-8000-000000000008', '00000005-0000-4000-8000-000000000008', true),
('00000006-0000-4000-8000-000000000009', '00000005-0000-4000-8000-000000000001', true),
('00000006-0000-4000-8000-00000000000a', '00000005-0000-4000-8000-000000000002', true),
('00000006-0000-4000-8000-00000000000b', '00000005-0000-4000-8000-000000000003', true),
('00000006-0000-4000-8000-00000000000c', '00000005-0000-4000-8000-000000000004', true);

-- 8. estoque
insert into estoques (id, nome_item, tipo, quantidade, quantidade_minima, validade) values
('00000008-0000-4000-8000-000000000001', 'Vacina Raiva V5', 'vacina', 25, 10, date_add(curdate(), interval 13 month)),
('00000008-0000-4000-8000-000000000002', 'Vacina V10', 'vacina', 2, 5, date_add(curdate(), interval 11 month)),
('00000008-0000-4000-8000-000000000003', 'Dipirona Gotas', 'medicamento', 40, 15, '2026-01-10'),
('00000008-0000-4000-8000-000000000004', 'Meloxicam 0.5mg', 'medicamento', 3, 10, date_add(curdate(), interval 9 month)),
('00000008-0000-4000-8000-000000000005', 'Amoxicilina', 'medicamento', 50, 20, date_add(curdate(), interval 14 month)),
('00000008-0000-4000-8000-000000000006', 'Antipulgas Spot-on', 'medicamento', 30, 10, date_add(curdate(), interval 18 month)),
('00000008-0000-4000-8000-000000000007', 'Soro Fisiológico', 'medicamento', 100, 30, date_add(curdate(), interval 25 month)),
('00000008-0000-4000-8000-000000000008', 'Vacina Gripe Canina', 'vacina', 15, 5, date_add(curdate(), interval 10 month)),
('00000008-0000-4000-8000-000000000009', 'Pomada Cicatrizante', 'medicamento', 12, 5, date_add(curdate(), interval 8 month)),
('00000008-0000-4000-8000-00000000000a', 'Gaze Estéril', 'medicamento', 80, 20, date_add(curdate(), interval 36 month));

-- 9. consultas
insert into consultas (id, pet_id, veterinario_id, data_hora, queixa_principal, diagnostico) values
('00000009-0000-4000-8000-000000000001', '00000006-0000-4000-8000-000000000001', '00000002-0000-4000-8000-000000000001', '2026-01-10 09:00:00', 'Apatia e falta de apetite', 'Infecção leve'),
('00000009-0000-4000-8000-000000000002', '00000006-0000-4000-8000-000000000002', '00000002-0000-4000-8000-000000000002', '2026-01-12 10:30:00', 'Coceira intensa nas orelhas', 'Otite externa'),
('00000009-0000-4000-8000-000000000003', '00000006-0000-4000-8000-000000000003', '00000002-0000-4000-8000-000000000003', '2026-01-15 14:00:00', 'Tosse seca', 'Traqueobronquite'),
('00000009-0000-4000-8000-000000000004', '00000006-0000-4000-8000-000000000004', '00000002-0000-4000-8000-000000000001', '2026-01-20 11:00:00', 'Check-up anual', 'Saúde excelente'),
('00000009-0000-4000-8000-000000000005', '00000006-0000-4000-8000-000000000005', '00000002-0000-4000-8000-000000000002', '2026-02-01 15:30:00', 'Queda de penas', 'Estresse ambiental'),
('00000009-0000-4000-8000-000000000006', '00000006-0000-4000-8000-000000000006', '00000002-0000-4000-8000-000000000004', '2026-02-05 08:30:00', 'Claudicação na pata traseira', 'Displasia leve'),
('00000009-0000-4000-8000-000000000007', '00000006-0000-4000-8000-000000000007', '00000002-0000-4000-8000-000000000001', '2026-02-10 09:30:00', 'Vômitos frequentes', 'Gastrite'),
('00000009-0000-4000-8000-000000000008', '00000006-0000-4000-8000-000000000008', '00000002-0000-4000-8000-000000000003', '2026-02-12 16:00:00', 'Cansaço ao caminhar', 'Sopro cardíaco inicial'),
('00000009-0000-4000-8000-000000000009', '00000006-0000-4000-8000-000000000009', '00000002-0000-4000-8000-000000000002', '2026-02-15 11:00:00', 'Ferida na pele', 'Dermatite alérgica'),
('00000009-0000-4000-8000-00000000000a', '00000006-0000-4000-8000-00000000000a', '00000002-0000-4000-8000-000000000001', '2026-02-18 13:30:00', 'Revisão geral', 'Saúde estável'),
('00000009-0000-4000-8000-00000000000b', '00000006-0000-4000-8000-00000000000b', '00000002-0000-4000-8000-000000000004', '2026-02-20 10:00:00', 'Dor articular', 'Artrose inicial'),
('00000009-0000-4000-8000-00000000000c', '00000006-0000-4000-8000-00000000000c', '00000002-0000-4000-8000-000000000001', '2026-02-22 14:30:00', 'Febre alta', 'Infecção viral'),
('00000009-0000-4000-8000-00000000000d', '00000006-0000-4000-8000-000000000001', '00000002-0000-4000-8000-000000000002', '2026-03-01 09:15:00', 'Retorno otite', 'Curado'),
('00000009-0000-4000-8000-00000000000e', '00000006-0000-4000-8000-000000000002', '00000002-0000-4000-8000-000000000003', '2026-03-03 11:00:00', 'Retorno tosse', 'Recuperado'),
('00000009-0000-4000-8000-00000000000f', '00000006-0000-4000-8000-000000000003', '00000002-0000-4000-8000-000000000001', '2026-03-05 16:00:00', 'Vacinação anual', 'Pronto para vacina');

-- 10. procedimentos
insert into procedimentos (id, nome, valor) values
('0000000a-0000-4000-8000-000000000001', 'Consulta Clínica', 150.00),
('0000000a-0000-4000-8000-000000000002', 'Exame de Sangue', 120.00),
('0000000a-0000-4000-8000-000000000003', 'Raio-X', 200.00),
('0000000a-0000-4000-8000-000000000004', 'Limpeza de Ouvido', 80.00),
('0000000a-0000-4000-8000-000000000005', 'Curativo', 60.00),
('0000000a-0000-4000-8000-000000000006', 'Banho e Tosa', 90.00),
('0000000a-0000-4000-8000-000000000007', 'Cirurgia Simples', 600.00),
('0000000a-0000-4000-8000-000000000008', 'Ultrassom', 250.00);

-- vínculo consultas e procedimentos
insert into consulta_procedimentos (consulta_id, procedimento_id) values
('00000009-0000-4000-8000-000000000001', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000001', '0000000a-0000-4000-8000-000000000002'),
('00000009-0000-4000-8000-000000000002', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000002', '0000000a-0000-4000-8000-000000000004'),
('00000009-0000-4000-8000-000000000003', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000003', '0000000a-0000-4000-8000-000000000003'),
('00000009-0000-4000-8000-000000000004', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000005', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000006', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000006', '0000000a-0000-4000-8000-000000000003'),
('00000009-0000-4000-8000-000000000007', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000007', '0000000a-0000-4000-8000-000000000002'),
('00000009-0000-4000-8000-000000000008', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000008', '0000000a-0000-4000-8000-000000000008'),
('00000009-0000-4000-8000-000000000009', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-000000000009', '0000000a-0000-4000-8000-000000000005'),
('00000009-0000-4000-8000-00000000000a', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-00000000000b', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-00000000000b', '0000000a-0000-4000-8000-000000000003'),
('00000009-0000-4000-8000-00000000000c', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-00000000000c', '0000000a-0000-4000-8000-000000000002'),
('00000009-0000-4000-8000-00000000000d', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-00000000000e', '0000000a-0000-4000-8000-000000000001'),
('00000009-0000-4000-8000-00000000000f', '0000000a-0000-4000-8000-000000000001');

-- 11. prescricoes
insert into prescricoes (id, consulta_id, estoque_id, dose, frequencia, duracao) values
('0000000b-0000-4000-8000-000000000001', '00000009-0000-4000-8000-000000000001', '00000008-0000-4000-8000-000000000003', '1 gota/kg', 'A cada 8 horas', '5 dias'),
('0000000b-0000-4000-8000-000000000002', '00000009-0000-4000-8000-000000000002', '00000008-0000-4000-8000-000000000004', '1 comprimido', 'A cada 24 horas', '7 dias'),
('0000000b-0000-4000-8000-000000000003', '00000009-0000-4000-8000-000000000003', '00000008-0000-4000-8000-000000000005', '250mg', 'A cada 12 horas', '10 dias'),
('0000000b-0000-4000-8000-000000000004', '00000009-0000-4000-8000-000000000006', '00000008-0000-4000-8000-000000000004', '1 comprimido', 'A cada 24 horas', '15 dias'),
('0000000b-0000-4000-8000-000000000005', '00000009-0000-4000-8000-000000000007', '00000008-0000-4000-8000-000000000003', '1 gota/kg', 'A cada 8 horas', '3 dias'),
('0000000b-0000-4000-8000-000000000006', '00000009-0000-4000-8000-000000000008', '00000008-0000-4000-8000-000000000004', '0.5 comprimido', 'A cada 24 horas', '30 dias'),
('0000000b-0000-4000-8000-000000000007', '00000009-0000-4000-8000-000000000009', '00000008-0000-4000-8000-000000000006', '1 pipeta', 'Dose única', '1 aplicação'),
('0000000b-0000-4000-8000-000000000008', '00000009-0000-4000-8000-00000000000b', '00000008-0000-4000-8000-000000000004', '1 comprimido', 'A cada 24 horas', '20 dias'),
('0000000b-0000-4000-8000-000000000009', '00000009-0000-4000-8000-00000000000c', '00000008-0000-4000-8000-000000000005', '500mg', 'A cada 12 horas', '7 dias'),
('0000000b-0000-4000-8000-00000000000a', '00000009-0000-4000-8000-00000000000d', '00000008-0000-4000-8000-000000000003', '1 gota', 'Se necessário', '2 dias'),
('0000000b-0000-4000-8000-00000000000b', '00000009-0000-4000-8000-00000000000e', '00000008-0000-4000-8000-000000000009', 'Conforme área', 'A cada 12 horas', '5 dias'),
('0000000b-0000-4000-8000-00000000000c', '00000009-0000-4000-8000-00000000000f', '00000008-0000-4000-8000-00000000000a', 'Uso local', 'Uma vez ao dia', '4 dias');

-- 12. aplicacoes de vacinas
insert into aplicacoes_vacinas (id, pet_id, estoque_id, lote, data_aplicacao, data_proxima_dose) values
('0000000c-0000-4000-8000-000000000001', '00000006-0000-4000-8000-000000000001', '00000008-0000-4000-8000-000000000001', 'Lote-R99', '2026-01-20', '2027-01-20'),
('0000000c-0000-4000-8000-000000000002', '00000006-0000-4000-8000-000000000002', '00000008-0000-4000-8000-000000000002', 'Lote-V10', '2026-01-25', date_add(curdate(), interval 10 day)),
('0000000c-0000-4000-8000-000000000003', '00000006-0000-4000-8000-000000000003', '00000008-0000-4000-8000-000000000001', 'Lote-R99', '2026-02-02', '2027-02-02'),
('0000000c-0000-4000-8000-000000000004', '00000006-0000-4000-8000-000000000004', '00000008-0000-4000-8000-000000000002', 'Lote-V10', '2026-02-10', date_add(curdate(), interval 20 day)),
('0000000c-0000-4000-8000-000000000005', '00000006-0000-4000-8000-000000000005', '00000008-0000-4000-8000-000000000008', 'Lote-G01', '2026-02-12', '2027-02-12'),
('0000000c-0000-4000-8000-000000000006', '00000006-0000-4000-8000-000000000006', '00000008-0000-4000-8000-000000000001', 'Lote-R99', '2026-02-15', '2027-02-15'),
('0000000c-0000-4000-8000-000000000007', '00000006-0000-4000-8000-000000000007', '00000008-0000-4000-8000-000000000002', 'Lote-V10', '2026-02-18', '2027-02-18'),
('0000000c-0000-4000-8000-000000000008', '00000006-0000-4000-8000-000000000008', '00000008-0000-4000-8000-000000000008', 'Lote-G01', '2026-02-20', date_add(curdate(), interval 27 day));

-- 13. cirurgias e internacoes
insert into cirurgias_internacoes (id, pet_id, veterinario_id, tipo, data_entrada, data_saida, observacoes) values
('0000000d-0000-4000-8000-000000000001', '00000006-0000-4000-8000-000000000001', '00000002-0000-4000-8000-000000000001', 'cirurgia', '2026-01-20 08:00:00', '2026-01-20 14:00:00', 'Retirada de corpo estranho leve'),
('0000000d-0000-4000-8000-000000000002', '00000006-0000-4000-8000-000000000006', '00000002-0000-4000-8000-000000000004', 'cirurgia', '2026-02-05 13:00:00', '2026-02-05 18:30:00', 'Correção ortopédica menor'),
('0000000d-0000-4000-8000-000000000003', '00000006-0000-4000-8000-000000000008', '00000002-0000-4000-8000-000000000003', 'internacao', '2026-02-12 10:00:00', '2026-02-14 12:00:00', 'Estabilização cardíaca'),
('0000000d-0000-4000-8000-000000000004', '00000006-0000-4000-8000-00000000000b', '00000002-0000-4000-8000-000000000004', 'cirurgia', '2026-02-22 08:00:00', '2026-02-22 12:30:00', 'Procedimento ortopédico para artrose inicial');

-- 14. convenios
insert into convenios (id, nome, percentual_desconto) values
('0000000e-0000-4000-8000-000000000001', 'PetAmigo Ouro', 15.00),
('0000000e-0000-4000-8000-000000000002', 'Plano PetSaúde', 10.00),
('0000000e-0000-4000-8000-000000000003', 'Sem Convênio', 0.00);

-- 15. contas
insert into contas (id, consulta_id, tutor_id, convenio_id, valor_total, forma_pagamento, status_pagamento) values
('0000000f-0000-4000-8000-000000000001', '00000009-0000-4000-8000-000000000001', '00000005-0000-4000-8000-000000000001', '0000000e-0000-4000-8000-000000000001', 229.50, 'pix', 'pago'),
('0000000f-0000-4000-8000-000000000002', '00000009-0000-4000-8000-000000000002', '00000005-0000-4000-8000-000000000002', '0000000e-0000-4000-8000-000000000002', 207.00, 'cartao credito', 'pago'),
('0000000f-0000-4000-8000-000000000003', '00000009-0000-4000-8000-000000000003', '00000005-0000-4000-8000-000000000003', '0000000e-0000-4000-8000-000000000003', 350.00, 'cartao debito', 'pago'),
('0000000f-0000-4000-8000-000000000004', '00000009-0000-4000-8000-000000000004', '00000005-0000-4000-8000-000000000004', '0000000e-0000-4000-8000-000000000003', 150.00, 'dinheiro', 'pago'),
('0000000f-0000-4000-8000-000000000005', '00000009-0000-4000-8000-000000000005', '00000005-0000-4000-8000-000000000005', '0000000e-0000-4000-8000-000000000003', 150.00, 'pix', 'pago'),
('0000000f-0000-4000-8000-000000000006', '00000009-0000-4000-8000-000000000006', '00000005-0000-4000-8000-000000000006', '0000000e-0000-4000-8000-000000000001', 297.50, 'cartao credito', 'pendente'),
('0000000f-0000-4000-8000-000000000007', '00000009-0000-4000-8000-000000000007', '00000005-0000-4000-8000-000000000007', '0000000e-0000-4000-8000-000000000002', 243.00, 'pix', 'pago'),
('0000000f-0000-4000-8000-000000000008', '00000009-0000-4000-8000-000000000008', '00000005-0000-4000-8000-000000000008', '0000000e-0000-4000-8000-000000000003', 400.00, 'cartao credito', 'pendente'),
('0000000f-0000-4000-8000-000000000009', '00000009-0000-4000-8000-000000000009', '00000005-0000-4000-8000-000000000001', '0000000e-0000-4000-8000-000000000003', 210.00, 'dinheiro', 'pago'),
('0000000f-0000-4000-8000-00000000000a', '00000009-0000-4000-8000-00000000000a', '00000005-0000-4000-8000-000000000002', '0000000e-0000-4000-8000-000000000001', 127.50, 'pix', 'pago');

```

</details>

### 3. Consultas de validação

As 15 consultas do arquivo [`3_Consulta_validacao.sql`](database/3_Consulta_validacao.sql) provam que o modelo funciona e que a massa de dados cumpre as regras:

| # | Consulta | O que prova |
|:-:|----------|-------------|
| 1 | `SELECT` + `WHERE` | Filtro simples (pets com mais de 10 kg) |
| 2 | `SELECT` + `WHERE` combinado | `OR` e subconsulta por especialidade |
| 3 | `INNER JOIN` | pets → raças → espécies |
| 4 | `INNER JOIN` | consultas → pets e veterinários |
| 5 | `INNER JOIN` | contas → tutores e convênios |
| 6 | `LEFT JOIN` | tutores e seus pets, **incluindo o tutor sem pets** |
| 7 | Tabela associativa N:N | tutores, pets e responsável financeiro |
| 8 | `ORDER BY` + `LIMIT` | os 5 pets mais pesados |
| 9 | Contagem por tabela | cada tabela atinge o **mínimo exigido** |
| 10 | `GROUP BY` + `HAVING` | pet com **mais de um tutor** (regra 1) |
| 11 | Auditoria da regra 1 | todo pet tem **exatamente 1** responsável financeiro |
| 12 | `NOT EXISTS` | tutor **sem pets atendidos nos últimos 12 meses** |
| 13 | Filtro por data | **item de estoque vencido** |
| 14 | Auditoria da regra 8 | `valor_total` confere com procedimentos menos o convênio |
| 15 | Auditoria da regra 9 | a conta é paga pelo responsável financeiro do pet |

**Resultado esperado da consulta 9** (contagem por tabela):

| Tabela | Total | Mínimo exigido | Atende |
|---|---|---|---|
| tutores | 9 | 8 | sim |
| pets | 12 | 12 | sim |
| especies | 3 | 3 | sim |
| racas | 6 | 6 | sim |
| veterinarios | 4 | 4 | sim |
| consultas | 15 | 15 | sim |
| procedimentos | 8 | 8 | sim |
| prescricoes | 12 | 12 | sim |
| aplicacoes_vacinas | 8 | 8 | sim |
| cirurgias_internacoes (cirurgias) | 3 | 3 | sim |
| estoques | 10 | 10 | sim |
| contas | 10 | 10 | sim |

**Consultas 10 a 15:** a 10 retorna 1 linha (Thor, com 2 tutores e 1 responsável); a 12 retorna Igor Souza; a 13 retorna a Dipirona Gotas; e as consultas 11, 14 e 15 retornam **zero linhas**, o que significa zero violações das regras 1, 8 e 9.

<details>
<summary><b>Ver o script completo · <code>database/3_Consulta_validacao.sql</code></b></summary>

```sql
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

```

</details>

---

## 📊 Consultas avançadas

As **6 perguntas do cliente** estão respondidas em [`4_Consultas_avancadas.sql`](database/4_Consultas_avancadas.sql). As perguntas **1 e 3 são respondidas a partir de views**. Os resultados abaixo foram obtidos executando o script sobre a massa de dados do `2_dml.sql`.

### Views

- **`vw_historico_atendimentos_pets`** (pergunta 1): junta pets, consultas, veterinários, procedimentos e prescrições, com `LEFT JOIN` para não perder consultas sem procedimento ou medicamento.
- **`vw_vacinas_proximas_vencer`** (pergunta 3): aplicações cuja próxima dose cai entre hoje e hoje + 30 dias, já com o tutor responsável financeiro e o telefone dele.

```sql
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
```

### Pergunta 1 · Histórico de atendimentos de cada pet (view)

Prontuário completo: consultas, procedimentos e medicamentos. Amostra do resultado para o pet **Thor** (a view retorna 24 linhas no total, uma por combinação de consulta, procedimento e medicamento):

| Pet_Nome | Data_Hora | Veterinario_Nome | Procedimento_Nome | Medicamento_Prescrito |
|---|---|---|---|---|
| Thor | 2026-03-01 09:15:00 | Dra. Camila Souza | Consulta Clínica | Dipirona Gotas |
| Thor | 2026-01-10 09:00:00 | Dr. Rafael Moreira | Consulta Clínica | Dipirona Gotas |
| Thor | 2026-01-10 09:00:00 | Dr. Rafael Moreira | Exame de Sangue | Dipirona Gotas |

```sql
/* 
  pergunta 1 (view): qual o histórico de atendimentos (consultas, procedimentos e medicamentos) de cada pet?
  por que importa: essencial para o veterinário acompanhar o prontuário completo de saúde de cada animal.
  resultado esperado: relação detalhada de todas as consultas, diagnósticos e insumos utilizados por pet.
*/
select * 
from vw_historico_atendimentos_pets
order by Data_Hora desc;
```

### Pergunta 2 · Faturamento por veterinário e por especialidade

Em ordem decrescente de faturamento.

**Por veterinário:**

| Veterinario_Nome | Especialidade_Nome | Faturamento_Total |
|---|---|---|
| Dr. Rafael Moreira | Clínico Geral | R$ 750,00 |
| Dr. Lucas Mendes | Cardiologia | R$ 750,00 |
| Dra. Camila Souza | Dermatologia | R$ 567,00 |
| Dra. Juliana Alves | Ortopedia | R$ 297,50 |

```sql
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
```

**Por especialidade:**

| Especialidade_Nome | Total_Veterinarios | Total_Contas | Faturamento_Total |
|---|---|---|---|
| Clínico Geral | 1 | 4 | R$ 750,00 |
| Cardiologia | 1 | 2 | R$ 750,00 |
| Dermatologia | 1 | 3 | R$ 567,00 |
| Ortopedia | 1 | 1 | R$ 297,50 |

```sql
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
```

### Pergunta 3 · Vacinas com dose prevista nos próximos 30 dias (view)

Lista de pets, tutores responsáveis e telefones, pronta para o contato da recepção. Como o seed usa datas relativas, o resultado é sempre o mesmo, em qualquer dia:

| Pet_Nome | Tutor_Nome | Tutor_Telefone | Vacina_Nome | Data_Proxima_Dose |
|---|---|---|---|---|
| Mel | Bruno Rocha | (41) 98888-2222 | Vacina V10 | hoje + 10 dias |
| Simba | Diego Martins | (41) 98888-4444 | Vacina V10 | hoje + 20 dias |
| Bela | Heloisa Ramos | (41) 98888-8888 | Vacina Gripe Canina | hoje + 27 dias |

```sql
/* 
  pergunta 3 (view): quais vacinas têm dose prevista para os próximos 30 dias, e de quais pets e tutores?
  por que importa: atende ao desejo de receber alertas preventivos para ligar aos tutores e agendar revacinação.
  resultado esperado: lista de pets, contatos dos tutores responsáveis e datas limites das próximas doses.
*/
select * 
from vw_vacinas_proximas_vencer
order by Data_Proxima_Dose asc;
```

### Pergunta 4 · Procedimentos mais realizados e receita de cada um

| Procedimento_Nome | Quantidade_Realizada | Receita_Gerada |
|---|---|---|
| Consulta Clínica | 15 | R$ 2.250,00 |
| Raio-X | 3 | R$ 600,00 |
| Exame de Sangue | 3 | R$ 360,00 |
| Ultrassom | 1 | R$ 250,00 |
| Limpeza de Ouvido | 1 | R$ 80,00 |
| Curativo | 1 | R$ 60,00 |

```sql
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
```

### Pergunta 5 · Atendimentos por espécie e raça (raças com mais de 2)

Apenas as raças com **mais de 2 atendimentos** aparecem (`HAVING`):

| Especie_Nome | Raca_Nome | Total_Atendimentos |
|---|---|---|
| Cão | Labrador | 4 |
| Cão | Poodle | 4 |
| Gato | Siamês | 3 |

```sql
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
```

### Pergunta 6 · Medicamentos abaixo do mínimo ou vencidos

| Nome_Item | Quantidade | Quantidade_Minima | Validade | Situacao |
|---|---|---|---|---|
| Dipirona Gotas | 40 | 15 | 2026-01-10 | Vencido |
| Meloxicam 0.5mg | 3 | 10 | hoje + 9 meses | Abaixo do mínimo |

```sql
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
```

### Consultas extras

Além das 6 perguntas do desafio:

**Extra 1 · tutores com maiores gastos**

| Tutor_Nome | Total_Consultas | Total_Gasto |
|---|---|---|
| Bruno Rocha | 3 | R$ 564,00 |
| Ana Clara Lima | 2 | R$ 439,50 |
| Heloisa Ramos | 1 | R$ 400,00 |
| Carla Dias | 1 | R$ 350,00 |
| Felipe Cardoso | 1 | R$ 297,50 |
| Gabriel Nunes | 1 | R$ 243,00 |
| Diego Martins | 1 | R$ 150,00 |
| Eliane Farias | 1 | R$ 150,00 |

```sql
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
```

**Extra 2 · itens com menos de 10 unidades**

| Nome_Item | Quantidade_Disponivel | Situacao_Estoque |
|---|---|---|
| Vacina V10 | 2 | Estoque Crítico |
| Meloxicam 0.5mg | 3 | Estoque Crítico |

```sql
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
```

---

## ⚙️ Back-end (acréscimo)

API REST que expõe o banco. Foi escrita em **SQL puro** (`mysql2`, sem ORM) de propósito: o banco continua sendo o protagonista, e as consultas avançadas são servidas exatamente como estão no script.

| Item | Escolha |
|------|---------|
| Runtime e linguagem | Node.js 22.13+ · TypeScript (ESM) |
| Framework | Express 5 |
| Banco | **SQLite local embutido** (`node:sqlite`, padrão) ou **MySQL** (`mysql2`) |
| Testes | Vitest + Supertest |
| Documentação | Swagger UI / OpenAPI 3.0 em `/api-docs` |

### Banco local embutido

Para rodar o projeto **sem instalar nem ligar um servidor MySQL**, a API traz um banco **SQLite local** embutido (módulo `node:sqlite` do próprio Node, sem dependência extra). Ele é criado e populado **automaticamente na primeira execução**, no arquivo `data/clinipet.db`, a partir dos **mesmos scripts MySQL** de [`database/`](database/): o DDL, o DML e as views são traduzidos para o SQLite em tempo de execução (`src/config/sqliteDialect.ts`), então os scripts MySQL continuam sendo a única fonte da verdade.

| | |
|---|---|
| **Escolha do banco** | `DB_DRIVER=sqlite` (padrão) ou `DB_DRIVER=mysql` no `.env`. O código das camadas (models, repositories, controllers) é o mesmo nos dois. |
| **Integridade** | Chaves estrangeiras ligadas, `UNIQUE` e `CHECK` no lugar dos `ENUM`. Os erros são traduzidos para os mesmos códigos HTTP (`400` / `409`). |
| **Datas relativas** | `curdate()`, `date_add` e `datediff` são traduzidos, então as views de vacinas e de estoque funcionam igual. |
| **Reiniciar do zero** | `npm run db:setup` apaga e recria o arquivo `data/clinipet.db`. |
| **Banco oficial** | O banco do projeto é o **MySQL** (scripts em `database/`). O modo local existe para estudar e demonstrar sem configurar servidor; para a entrega, use `DB_DRIVER=mysql`. |

> O Node pode exibir `ExperimentalWarning: SQLite is an experimental feature` ao iniciar. É um aviso do próprio Node sobre o módulo `node:sqlite` e não afeta o funcionamento.

### Camadas

Organização em camadas (**Models · Controllers · Routes · Repositories**):

```mermaid
flowchart LR
    C["Cliente / Front-end"] -- "HTTP · JSON" --> R["routes"]
    R --> K["controller"]
    K --> M["model<br/>(valida e gera UUID)"]
    K --> P["repository<br/>(SQL puro)"]
    P --> DB[("SQLite local ou MySQL")]
    K -. "erros" .-> E["errorHandler<br/>400 · 404 · 409 · 500"]
```

- **Model:** classe com atributos privados e setters que validam; `from()` valida a entrada e gera o UUID, `restore()` recria o objeto a partir do banco.
- **Repository:** só fala com o banco, com placeholders (`?` / `??`) contra SQL injection.
- **errorHandler:** traduz erros em HTTP. Falhas de integridade do MySQL viram `400` (FK inexistente) ou `409` (valor duplicado, registro com vínculos).

**Regras de negócio garantidas pela API**

| Regra | Como é aplicada |
|:-----:|-----------------|
| 1 | O pet só é criado com ≥ 1 tutor e **exatamente 1 responsável financeiro**, em transação. Não é possível remover o último tutor nem o responsável sem transferir a responsabilidade; um tutor responsável por pets não pode ser excluído. |
| 2 | Raça pertence a uma espécie (FK obrigatória). |
| 3 | CRMV único e no formato `CRMV-UF 0000`. |

---

## 🖥️ Front-end (acréscimo)

Painel web **minimalista e premium**, em HTML, CSS e JavaScript puros (sem framework, sem build e sem CDN), servido pelo próprio Express na porta 3002. Usa a logo e as cores da identidade visual da CliniPet, tema claro e escuro automáticos e layout responsivo.

| Tela | O que faz |
|------|-----------|
| **Painel** | KPIs, faturamento por veterinário, atendimentos por raça, **vacinas dos próximos 30 dias** e **medicamentos em alerta** |
| **Pets · Tutores · Consultas · Veterinários** | Listagem, busca por palavra-chave, cadastro, edição e exclusão |
| **Prontuário do pet** | Dados, tutores (N:N, com responsável financeiro) e histórico vindo da view |
| **Raças · Espécies · Especialidades** | Cadastros auxiliares |
| **Consultas avançadas** | As 6 perguntas do cliente (e os extras) executadas no banco e exibidas em tabela |

<div align="center">

| Prontuário do pet | Consultas avançadas |
|:---:|:---:|
| <img src="docs/screenshots/prontuario.png" alt="Prontuário do pet" width="100%" /> | <img src="docs/screenshots/consultas-avancadas.png" alt="Consultas avançadas" width="100%" /> |

<img src="docs/screenshots/painel-escuro.png" alt="Painel no tema escuro" width="62%" />

</div>

Arquitetura **Model-View-Presenter**:

```mermaid
flowchart LR
    subgraph FE["Front-end · MVP"]
        V["View<br/>view.js · icons.js"] <--> P["Presenter<br/>presenters/*.js"] <--> M["Model<br/>model.js"]
    end
    M -- "fetch · JSON" --> API["API REST · Express"] --> DB[("MySQL")]
```

**Identidade visual** (extraída da logo):

| Cor | Hex | Uso |
|-----|-----|-----|
| 🟩 Teal | `#0D9488` | Cor principal, ações e navegação |
| 🟧 Coral | `#FF6448` | Destaques e alertas críticos |
| 🟨 Dourado | `#F59E0B` | Avisos e atenção |

---

## ▶️ Como executar

### Opção A · Somente o banco de dados (para avaliar o SQL)

**Requisitos:** MySQL **8.0.13+** e MySQL Workbench ou DBeaver. Não é preciso Node.js.

1. Abra a conexão com o servidor MySQL.
2. Execute os arquivos de [`database/`](database/) **nesta ordem**, cada um inteiro (Workbench: abra o arquivo e clique no raio ⚡; DBeaver: `Alt + X`):
   1. `1_ddl.sql` (cria o banco `clinipet` e as tabelas)
   2. `2_dml.sql` (popula o banco)
   3. `3_Consulta_validacao.sql` (valida o modelo e a massa de dados)
   4. `4_Consultas_avancadas.sql` (cria as views e roda as 6 perguntas)

> O `1_ddl.sql` apaga e recria as tabelas, então pode ser reexecutado quando quiser.

### Opção B · Aplicação completa com banco local (recomendada, sem instalar MySQL)

**Requisito:** apenas Node.js **22.13+** (confira com `node -v`).

```bash
# 1. clonar o repositório
git clone <url-do-seu-repositorio>
cd <pasta-do-projeto>

# 2. instalar as dependências
npm install

# 3. iniciar a aplicação
npm run dev
```

Na primeira execução o banco local é **criado e populado sozinho** (arquivo `data/clinipet.db`). Abra **http://localhost:3002** para o painel e **http://localhost:3002/api-docs** para a documentação Swagger.

O arquivo `.env` é **opcional** neste modo. Para mudar a porta ou o arquivo do banco, copie o modelo (`cp .env.example .env`; no Windows cmd: `copy .env.example .env`) e edite. Para voltar o banco ao estado inicial: `npm run db:setup`.

```bash
npm test               # 36 testes
npm run test:coverage  # com cobertura
npm run build && npm start   # versão compilada
```

### Opção C · Aplicação com MySQL (o banco oficial do projeto)

**Requisitos:** Node.js **22.13+** e MySQL **8.0.13+** em execução.

```bash
npm install
cp .env.example .env          # Windows (cmd): copy .env.example .env
```

Edite o `.env`: troque `DB_DRIVER=sqlite` por `DB_DRIVER=mysql` e preencha `DB_USER` e `DB_PASSWORD`. Depois:

```bash
npm run db:setup    # executa 1_ddl.sql, 2_dml.sql e as views do 4_... no MySQL
npm run dev
```

### Abrindo no VS Code

```bash
code .        # dentro da pasta do projeto
```

Extensões úteis: **SQLTools** ou **MySQL** para rodar os `.sql`, e **Markdown Preview Mermaid Support** para visualizar o diagrama ER.

---

## 🔐 Variáveis de ambiente

O arquivo `.env` é **opcional** com o banco local. Para configurar, copie o [`.env.example`](.env.example). O `.env` com credenciais reais **não vai para o Git** (está no `.gitignore`), assim como a pasta `data/`.

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `DB_DRIVER` | `sqlite` (banco local, padrão) ou `mysql` | `sqlite` |
| `DB_FILE` | Arquivo do banco local (só com `sqlite`) | `data/clinipet.db` |
| `PORT` | Porta da aplicação | `3002` |
| `DB_HOST` | Servidor do MySQL (só com `mysql`) | `localhost` |
| `DB_PORT` | Porta do MySQL (só com `mysql`) | `3306` |
| `DB_USER` | Usuário do MySQL (só com `mysql`) | `root` |
| `DB_PASSWORD` | Senha do MySQL (só com `mysql`) | `sua_senha_aqui` |
| `DB_NAME` | Nome do banco MySQL (só com `mysql`) | `clinipet` |

---

## 📡 Documentação dos endpoints

Todos os dados trafegam em JSON e os identificadores são UUID. A documentação interativa fica em **`/api-docs`**.

| Código | Quando |
|:------:|--------|
| `200` | Consulta, atualização ou remoção concluída |
| `201` | Registro criado |
| `400` | Dados inválidos, ID que não é UUID ou chave estrangeira inexistente |
| `404` | Registro ou rota não encontrada |
| `409` | Valor duplicado (CPF, CRMV...) ou registro com vínculos |
| `500` | Erro interno |

#### Especialidades

| Método | Endpoint | Descrição |
|:---:|---|---|
| GET | `/especialidades` | Lista todos(as) |
| GET | `/especialidades/search/:keyword` | Pesquisa por palavra-chave |
| GET | `/especialidades/:id` | Consulta especialidade pelo ID |
| POST | `/especialidades` | Cadastra especialidade |
| PUT | `/especialidades/:id` | Atualiza especialidade (envia todos os campos) |
| DELETE | `/especialidades/:id` | Remove especialidade |

Corpo do `POST` / `PUT`:

```json
{ "nome": "Cardiologia" }
```

#### Veterinários

| Método | Endpoint | Descrição |
|:---:|---|---|
| GET | `/veterinarios` | Lista todos(as) (filtros: `?especialidade_id=`) |
| GET | `/veterinarios/search/:keyword` | Pesquisa por palavra-chave |
| GET | `/veterinarios/:id` | Consulta veterinário pelo ID |
| POST | `/veterinarios` | Cadastra veterinário |
| PUT | `/veterinarios/:id` | Atualiza veterinário (envia todos os campos) |
| DELETE | `/veterinarios/:id` | Remove veterinário |

Corpo do `POST` / `PUT`:

```json
{ "nome": "Dr. Lucas Mendes", "crmv": "CRMV-PR 9012", "especialidade_id": "<uuid>" }
```

#### Espécies

| Método | Endpoint | Descrição |
|:---:|---|---|
| GET | `/especies` | Lista todos(as) |
| GET | `/especies/search/:keyword` | Pesquisa por palavra-chave |
| GET | `/especies/:id` | Consulta espécie pelo ID |
| POST | `/especies` | Cadastra espécie |
| PUT | `/especies/:id` | Atualiza espécie (envia todos os campos) |
| DELETE | `/especies/:id` | Remove espécie |

Corpo do `POST` / `PUT`:

```json
{ "nome": "Cão" }
```

#### Raças

| Método | Endpoint | Descrição |
|:---:|---|---|
| GET | `/racas` | Lista todos(as) (filtros: `?especie_id=`) |
| GET | `/racas/search/:keyword` | Pesquisa por palavra-chave |
| GET | `/racas/:id` | Consulta raça pelo ID |
| POST | `/racas` | Cadastra raça |
| PUT | `/racas/:id` | Atualiza raça (envia todos os campos) |
| DELETE | `/racas/:id` | Remove raça |

Corpo do `POST` / `PUT`:

```json
{ "nome": "Labrador", "especie_id": "<uuid>" }
```

#### Tutores

| Método | Endpoint | Descrição |
|:---:|---|---|
| GET | `/tutores` | Lista todos(as) |
| GET | `/tutores/search/:keyword` | Pesquisa por palavra-chave |
| GET | `/tutores/:id` | Consulta tutor pelo ID |
| POST | `/tutores` | Cadastra tutor |
| PUT | `/tutores/:id` | Atualiza tutor (envia todos os campos) |
| DELETE | `/tutores/:id` | Remove tutor |

Corpo do `POST` / `PUT`:

```json
{ "nome": "Ana Clara Lima", "cpf": "111.222.333-44", "telefone": "(41) 98888-1111", "email": "ana.lima@email.com" }
```

#### Pets

| Método | Endpoint | Descrição |
|:---:|---|---|
| GET | `/pets` | Lista todos(as) (filtros: `?raca_id=`) |
| GET | `/pets/search/:keyword` | Pesquisa por palavra-chave |
| GET | `/pets/:id` | Consulta pet pelo ID |
| POST | `/pets` | Cadastra pet |
| PUT | `/pets/:id` | Atualiza pet (envia todos os campos) |
| DELETE | `/pets/:id` | Remove pet |

Corpo do `POST` (o `PUT` não recebe `tutores`):

```json
{ "nome": "Thor", "raca_id": "<uuid>", "data_nascimento": "2020-05-10", "peso": 30.5, "tutores": [ { "tutor_id": "<uuid>", "responsavel_financeiro": true } ] }
```

#### Consultas

| Método | Endpoint | Descrição |
|:---:|---|---|
| GET | `/consultas` | Lista todos(as) (filtros: `?pet_id= ou ?veterinario_id=`) |
| GET | `/consultas/search/:keyword` | Pesquisa por palavra-chave |
| GET | `/consultas/:id` | Consulta consulta pelo ID |
| POST | `/consultas` | Cadastra consulta |
| PUT | `/consultas/:id` | Atualiza consulta (envia todos os campos) |
| DELETE | `/consultas/:id` | Remove consulta |

Corpo do `POST` / `PUT`:

```json
{ "pet_id": "<uuid>", "veterinario_id": "<uuid>", "data_hora": "2026-01-10 09:00:00", "queixa_principal": "Apatia", "diagnostico": "Infecção leve" }
```


#### Tutores do pet (relacionamento N:N)

| Método | Endpoint | Descrição | Corpo |
|:------:|----------|-----------|-------|
| GET | `/pets/:petId/tutores` | Lista os tutores do pet | n/a |
| POST | `/pets/:petId/tutores` | Vincula um tutor ao pet | `{ "tutor_id": "<uuid>", "responsavel_financeiro": false }` |
| PUT | `/pets/:petId/tutores/:tutorId` | Define o responsável financeiro | `{ "responsavel_financeiro": true }` |
| DELETE | `/pets/:petId/tutores/:tutorId` | Desvincula o tutor | n/a |

#### Relatórios (consultas avançadas)

SQL do banco exposto como API, somente leitura:

| Método | Endpoint | Origem |
|:------:|----------|--------|
| GET | `/relatorios/historico-pets?pet_id=` | Pergunta 1 (view) |
| GET | `/relatorios/faturamento-veterinarios` | Pergunta 2 |
| GET | `/relatorios/faturamento-especialidades` | Pergunta 2 (por especialidade) |
| GET | `/relatorios/vacinas-proximas` | Pergunta 3 (view) |
| GET | `/relatorios/procedimentos-mais-realizados` | Pergunta 4 |
| GET | `/relatorios/atendimentos-por-raca?minimo=2` | Pergunta 5 |
| GET | `/relatorios/estoque-alertas` | Pergunta 6 |
| GET | `/relatorios/maiores-gastos-tutores` | Extra 1 |
| GET | `/relatorios/estoque-baixo` | Extra 2 |
| GET | `/relatorios/estoque-abaixo-minimo` | Itens abaixo do `quantidade_minima` |
| GET | `/relatorios/estoque-vencidos` | Itens com validade anterior a hoje |

---

## 🧪 Testes automatizados

**36 testes** com [Vitest](https://vitest.dev) e Supertest, sem precisar de MySQL. Nos testes de API a camada de banco é simulada; nos testes do banco local e ponta a ponta o banco é **real** (SQLite em memória, populado pelos scripts de `database/`).

| Arquivo | Testes | O que verifica |
|---------|:------:|----------------|
| `src/tests/models.test.ts` | 8 | Validações dos models (nome, CPF, CRMV, data de nascimento, peso, data/hora), geração de UUID e a regra de tutores do pet |
| `src/tests/api.test.ts` | 16 | CRUD completo com `200` / `201` / `400` / `404` / `409`, FK inexistente, criação de pet com tutores em transação, exclusão de tutor responsável e relatório (banco simulado) |
| `src/tests/sqlite.test.ts` | 6 | Tradução MySQL → SQLite, seed com a massa mínima do desafio, integridade (duplicado, FK, `CHECK`), rollback de transação e as views das perguntas 1 e 3 |
| `src/tests/e2e.test.ts` | 6 | Express + banco local real: listagem, pet com tutores, `409` por CPF repetido e por vínculos, pergunta 6 e busca com curingas escapados |

---

## 📁 Estrutura do repositório

```
clinipet/
├── README.md
├── package.json · tsconfig.json · vitest.config.ts
├── .env.example · .gitignore · LICENSE
├── data/                       banco local gerado automaticamente (fora do Git)
├── database/                   ⭐ núcleo do projeto
│   ├── 1_ddl.sql
│   ├── 2_dml.sql
│   ├── 3_Consulta_validacao.sql
│   ├── 4_Consultas_avancadas.sql
│   └── versao_int_original/    primeira versão (chaves INT) e modelo .mwb
├── src/                        API REST (acréscimo)
│   ├── config/                 banco (SQLite local / MySQL), tradução de dialeto, OpenAPI
│   ├── models/                 classes de domínio e validações
│   ├── repository/             SQL puro
│   ├── controller/             lógica das requisições
│   ├── routes/                 mapa de rotas
│   ├── errors/                 erros e errorHandler
│   ├── tests/                  36 testes (Vitest)
│   ├── app.ts · server.ts
├── frontend/                   painel web (acréscimo)
│   ├── index.html · css/ · assets/
│   └── js/                     model · view · presenters (MVP)
├── scripts/setup-db.ts         recria o banco a partir de /database
└── docs/                       logo, capturas de tela e arquitetura
```

---

## 👤 Autor e licença

Projeto acadêmico de **Banco de Dados** · Desafio do Prof. MSc. Edgar Cabral.

Desenvolvido por **[Seu Nome](https://github.com/seu-usuario)**. Distribuído sob a licença MIT (veja [`LICENSE`](LICENSE)).

<div align="center">

<sub>CliniPet · MySQL · SQL · TypeScript</sub>

</div>
