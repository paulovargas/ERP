# Modo mock para desenvolvimento

Escopo: login atual e CRUD de clientes/usuarios sem API, com persistencia no localStorage.

1. Concluido: configuracao Angular mock explicita e credenciais de demonstracao centralizadas.
2. Concluido: interceptor para login e CRUD de clientes/usuarios com persistencia local.
3. Compilacoes mock e producao aprovadas; testes adicionados e compilados, mas a execucao foi impedida por falha de inicializacao do ChromeHeadless (GPU/permissoes do ambiente). Comandos e limites documentados no README.

Aceite: login valido abre backoffice; login invalido falha; CRUD persiste apos recarregar; configuracao normal continua usando API.

Commits sugeridos: configuracao e implementacao mock; validacao e documentacao.

Validacao executada: `npm.cmd run build:mock`, `npm.cmd run build` e `git diff --check`.
Producao emitiu avisos de tamanho de bundle e seletores CSS; compilacao terminou com sucesso.
Teste tentado: `npm.cmd test -- --watch=false --browsers=ChromeHeadless --include=src/app/core/interceptors/mock.interceptor.spec.ts`.
