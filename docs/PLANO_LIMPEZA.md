# Organizacao e limpeza do projeto

## Escopo

Remover codigo legado sem referencias no fluxo atual, preservando o menu,
o mock, as rotas de login e backoffice e os cadastros de clientes e usuarios.
Manter os scripts SQL manuais e os documentos de planejamento.

## Entregas

- [x] Remover paginas antigas, autenticacao duplicada e seus auxiliares exclusivos.
- [x] Retirar o menu duplicado, preservando o componente vazio usado pelo template atual.
- [x] Preservar a API: remocoes e ajustes revertidos apos revisao com Paulo.
- [x] Documentar a estrutura mantida e validar os builds e a compilacao dos testes.

Cada entrega corresponde a uma unidade de revisao; nenhum commit ou envio sera
feito automaticamente. Nao sao necessarias novas dependencias.

## Validacao

- `cd erp-web-app; npm.cmd run build`
- `cd erp-web-app; npm.cmd run build:mock`
- `cd erp-web-app; npx.cmd tsc --noEmit -p tsconfig.spec.json`
- `cd erp-api; .\mvnw.cmd clean package` (JDK 25)
- Busca por referencias aos arquivos removidos e `git diff --check`.

Aceite: ausencia de imports quebrados, menu ativo preservado e builds aprovados,
ou limitacoes do ambiente registradas.

## Resultado

- 32 arquivos legados do frontend removidos, todos rastreados e sem alteracoes locais.
- API restaurada integralmente ao estado anterior a limpeza: DTOs, inicializador e configuracoes preservados.
- Estrutura do frontend documentada no README.
- Menu preservado; apenas o import do componente vazio foi atualizado para seu arquivo proprio.
- Builds Angular de producao e mock aprovados; compilacao dos testes aprovada.
- Maven `clean package` foi aprovado com JDK 25 durante a limpeza; as alteracoes da API foram depois revertidas a pedido de Paulo.
- Nenhuma referencia restante aos simbolos removidos; `git diff --check` aprovado.
- Avisos do build: tamanho do bundle, seletores Bootstrap e uso de Unsafe pelo Lombok.
- A primeira tentativa de producao precisou de acesso a rede para baixar fontes;
  o Maven precisou baixar dependencias ausentes no cache. As validacoes finais passaram.
