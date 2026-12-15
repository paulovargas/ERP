# ERP Web App

Frontend do ERP feito com Angular 22.3.0, Angular Material 22.3.0 e Bootstrap 5.

## Organizacao do codigo

- `src/app/features/auth`: pagina de login em uso.
- `src/app/features/backoffice`: area autenticada, clientes e usuarios.
- `src/app/core`: modelos, servicos, guards, interceptors e dados mock.
- `src/app/layout`: navegacao, conteudo das rotas e rodape.
- `src/environments`: configuracoes da API e do modo mock.

A autenticacao ativa usa `core/services/auth.service.ts`,
`core/guards/auth.guard.ts` e `core/interceptors/auth.interceptor.ts`.
O menu ativo fica em `layout/components/navigation`.

## Requisitos

- Node.js 24.15.0 (`.nvmrc`)
- npm 11 ou superior

## Instalar e iniciar

```bash
nvm install 24.15.0
nvm use 24.15.0
npm ci
npm start
```

A aplicacao fica disponivel em `http://localhost:4200`.

## Build

### Desenvolvimento sem API (mock)

```bash
npm run start:mock
```

Acesse `http://localhost:4200` com `admin@tomesoft.com.br` e senha de demonstracao `Senha123456*`.
As credenciais ficam em `src/app/core/mock-config.ts`.

O modo mock atende login, menus do backoffice e listagem, inclusao, edicao e exclusao de clientes e usuarios.
O menu mock exibe o catalogo completo da API: Sistema, Cadastros, Movimento, Relatorios e Integracao.
As telas implementadas continuam sendo Clientes e Usuarios; as demais opcoes ainda nao possuem paginas.
Clientes e Usuarios compartilham os cadastros, persistidos no navegador na chave
`erp_mock_clients_v1` do localStorage. Remova essa chave para restaurar os dados iniciais.
Somente o administrador de demonstracao pode fazer login: criar usuarios ou editar suas
senhas no mock nao altera as credenciais de acesso. As senhas dos cadastros nao sao persistidas.
As validacoes do backend nao sao reproduzidas integralmente.

O login tenta primeiro a API, inclusive nesta configuracao. O mock entra apenas
se a conexao falhar (status 0); respostas 401, 403 ou erros do servidor nao ativam o mock.
Apos login pela API, menus e cadastros usam a API. Apos login offline, a sessao
continua no mock; saia e entre novamente para tentar a API quando ela voltar.
`npm start` utiliza exclusivamente a API, sem fallback.
Para compilar esse modo, execute `npm run build:mock`.
O comando `build:github-pages` usa o mesmo mock, com as otimizacoes de producao.
No PowerShell com scripts bloqueados, use `npm.cmd` no lugar de `npm`.

Validacao do modo mock:

```bash
npm test -- --watch=false --browsers=ChromeHeadless --include=src/app/core/interceptors/mock.interceptor.spec.ts
```

```bash
npm run build
```

Para gerar os arquivos usados no GitHub Pages:

```bash
npm run build:github-pages
```

O comando atualiza a pasta `docs/` com o modo mock e a base `/ERP/`, incluindo
o fallback `404.html` para as rotas Angular. No GitHub Pages, use as mesmas
credenciais de demonstracao acima; os cadastros ficam salvos apenas no navegador.
Inclua os arquivos gerados de `docs/` no commit da publicacao.

## Testes existentes

```bash
npm test
```
