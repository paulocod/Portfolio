# Convenções de código

Três regras travadas no Biome (`biome.json`, nível `error`) e conferidas por `src/repo/biomeRules.test.ts`. O `npm run lint` e o CI as aplicam; não há exceção por pasta.

## Nome de arquivo

`useFilenamingConvention` aceita `camelCase`, `kebab-case`, `snake_case` ou o nome de um export do próprio arquivo.

- Componente em Pascal: o nome do arquivo é o de um dos seus exports (`PostCard.tsx` exporta `PostCard`). A regra não limita a um componente por arquivo; dividir quando um arquivo exporta vários componentes independentes é convenção de revisão, não do Biome.
- Módulo `.ts`: camel (`posts.ts`, `usePost.ts`).
- Reservados do Next e scripts: kebab (`opengraph-image.tsx`, `global-not-found.tsx`, `smoke-checks.mjs`). Config como `*.config.mjs`.
- Testes (`*.test.ts` e `*.test.tsx`) aceitam também Pascal, porque levam o nome do componente que testam (`Button.test.tsx`), e esse arquivo já é conferido. Fora dos padrões, como `foo_Bar-baz.test.ts`, reprova.

## `type`, não `interface`

`useConsistentTypeDefinitions` exige `type` (`options.style: "type"`). Extensão vira interseção: `type A = B & { ... }`.

Motivo: o projeto não usa `declare module`, `declare global` nem `.d.ts`, então nenhum tipo depende de declaration merging, a única vantagem de `interface`. Um estilo só reduz decisão em revisão.

## Sem barrel

`noBarrelFile` proíbe `export * from` e `export { x } from`, mesmo num módulo que também tem código. Reexportar só tipo (`export type { X } from`) é permitido. Importe do arquivo de origem. `src/messages/index.ts` não é barrel: monta dado, e o lint não o aponta, então não há exceção.

## O que não entra aqui

O idioma dos nomes (português ou inglês) e o das URLs seguem em decisão à parte.
