# Arquitetura da CliniPet

O banco de dados é o núcleo do projeto. A API e o painel web são camadas que o consomem.

```
MySQL (database/)  →  API REST (src/)  →  Painel web (frontend/)
```

## Banco de dados

- MySQL 8.0.13+, 16 tabelas em 3FN, chaves `CHAR(36)` (UUID).
- Scripts em `database/`: `1_ddl.sql` → `2_dml.sql` → `3_Consulta_validacao.sql` → `4_Consultas_avancadas.sql`.
- A integridade (PK, FK, `UNIQUE`, `ENUM`, `CASCADE`) é responsabilidade do banco. A API só traduz os erros em respostas HTTP.

## API (`src/`)

| Item | Escolha |
|------|---------|
| Runtime / linguagem | Node 22.13+, TypeScript, ESM (`module: nodenext`) |
| Framework | Express 5 |
| Acesso ao banco | SQL puro com placeholders, sem ORM: SQLite local embutido (`node:sqlite`, padrão) ou MySQL (`mysql2`) |
| Testes | Vitest + Supertest, cobertura V8 |
| Documentação | Swagger UI / OpenAPI 3.0 em `/api-docs` |
| `tsconfig` | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax` |

```
src/
├── config/       banco (database.ts escolhe SQLite local ou MySQL), tradução de dialeto, especificação OpenAPI
├── models/       classes de domínio: atributos privados, setters que validam, from() e restore()
├── repository/   SQL puro; um repository por entidade (herda BaseRepository)
├── controller/   recebe a requisição, chama model e repository, devolve o código HTTP
├── routes/       mapeia método + caminho para o controller
├── errors/       AppError, ValidationError (400), NotFoundError (404), ConflictError (409), errorHandler
├── tests/        *.test.ts
├── app.ts        monta o Express (exporta `app`, usado nos testes)
└── server.ts     só faz o listen
```

Fluxo de uma requisição: `rota → controller → model.from() (valida) → repository (SQL) → resposta`.

- **Model:** `from(input, id?)` valida tudo pelos setters e gera o UUID; `restore(row)` recria o objeto a partir do banco.
- **Repository:** só fala com o banco; erros do MySQL (duplicidade, FK) sobem como estão.
- **errorHandler:** único lugar que transforma erros em HTTP (`400`, `404`, `409`, `500`).
- **Transações:** operações com mais de uma escrita (pet + tutores, troca de responsável financeiro) usam `withTransaction`.

Convenções: JSON em `snake_case`, igual às colunas · `GET` lista e por ID, `POST` cria (`201`), `PUT` substitui e revalida todos os campos (`200`), `DELETE` remove (`200`) · filtros por query string e pesquisa em `/recurso/search/:keyword`.

## Banco local embutido

`config/database.ts` escolhe o driver por `DB_DRIVER`. No modo `sqlite` (padrão), `config/sqlite.ts` abre `data/clinipet.db` e, se estiver vazio, executa os scripts MySQL de `database/` traduzidos por `config/sqliteDialect.ts` (UUID padrão, `ENUM` → `CHECK`, funções de data, views). O adaptador imita a interface do `mysql2` (`query` devolve `[resultado, campos]`), então repositories e controllers não sabem qual banco está por baixo. Há uma única conexão, com fila de operações, para que transações nunca se misturem. Erros de integridade do SQLite são traduzidos para os códigos do MySQL (`ER_DUP_ENTRY`, `ER_NO_REFERENCED_ROW_2`, `ER_ROW_IS_REFERENCED_2`).

## Painel web (`frontend/`)

HTML, CSS e JavaScript puros (ES modules), sem framework, sem build e sem CDN. Servido pelo Express em `/`.

```
frontend/js/
├── model.js        acesso à API (fetch) e cache das listas de apoio
├── view.js         criação de DOM, formatação e componentes (nunca usa innerHTML com dados da API)
├── presenters/     dashboard, entity (CRUD genérico), prontuario, reports
├── entities.js     configuração declarativa das telas e das perguntas do cliente
└── main.js         roteador por hash e menu
```

Padrão **Model-View-Presenter**: o presenter busca dados pelo model e entrega ao view, que só desenha.
