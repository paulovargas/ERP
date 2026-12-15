# ERP Web App

Frontend do ERP feito com Angular 22.3.0, Angular Material 22.3.0 e Bootstrap 5.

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

Acesse `http://localhost:4200` com `admin@tomesoft.com.br` e senha de demonstracao `Senha123*`.
As credenciais ficam em `src/app/core/mock-config.ts`.

O modo mock atende login, menus do backoffice e listagem, inclusao, edicao e exclusao de clientes e usuarios.
O menu mock exibe o catalogo completo da API: Sistema, Cadastros, Movimento, Relatorios e Integracao.
As telas implementadas continuam sendo Clientes e Usuarios; as demais opcoes ainda nao possuem paginas.
Clientes e Usuarios compartilham os cadastros, persistidos no navegador na chave
`erp_mock_clients_v1` do localStorage. Remova essa chave para restaurar os dados iniciais.
Somente o administrador de demonstracao pode fazer login: criar usuarios ou editar suas
senhas no mock nao altera as credenciais de acesso. As senhas dos cadastros nao sao persistidas.
As validacoes do backend nao sao reproduzidas integralmente.

Para voltar a API, encerre o servidor mock e execute `npm start`.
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
