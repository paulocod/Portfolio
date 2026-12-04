# Processo do repositório

Decisões de processo que não mudam o comportamento do site. Registradas em 2026-12-04 (#247).

## Hook de Git: não há, o CI é o portão

O repositório não tem `lefthook.yml`, `.husky` nem hook versionado. O `core.hooksPath` global de quem mantém o projeto aponta para um shim do lefthook que, sem `lefthook.yml`, não faz nada aqui e só imprime "No config files with names lefthook".

Decisão: não versionar hook. O portão é o CI: `Lint & Format Check`, `Build Test` e `Security Analysis` são checks obrigatórios na `dev` e na `main` (`docs/release.md`, "Proteção de branch"). Um hook versionado só protegeria quem tivesse o lefthook instalado, e o `npm run lint` já roda o mesmo `biome check` que o CI. Rever se aparecer mais de um colaborador ou se commits com formatação errada passarem a chegar ao PR com frequência.

## `SECURITY.md`

Existe na raiz, em pt e en. O canal é o relato privado de vulnerabilidade do GitHub, que está ligado no repositório (conferido pela API em 2026-12-04). Não há e-mail no arquivo, de propósito: o `src/repo/securityPolicy.test.ts` reprova qualquer endereço nele. Para trocar de canal, editar o arquivo e o teste.

## `CODEOWNERS` e `CONTRIBUTING`: não há

Há um só mantenedor, e a proteção de branch não exige revisão de código (`docs/release.md`). Um `CODEOWNERS` pediria uma revisão que o repositório não cobra, e um `CONTRIBUTING` convidaria uma contribuição que o projeto, um portfólio pessoal, não busca. Rever se o repositório passar a ter colaboradores.

## Pinagem das actions

Em `docs/release.md`, seção "Pinagem das actions".
