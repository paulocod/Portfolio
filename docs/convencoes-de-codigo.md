# Convenções de código

As três primeiras seções são regras travadas no Biome (`biome.json`, nível `error`) e conferidas por `src/repo/biomeRules.test.ts`. O `npm run lint` e o CI as aplicam; não há exceção por pasta. As seções de idioma, no fim, são convenção de revisão: o lint não as confere e elas têm exceções escritas.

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

## Idioma dos nomes (#239)

Decisão do Paulo, 2026-12-04: **código em inglês; scripts e fixtures em português.** É exceção escrita, não esquecimento.

- `src/` é em inglês. As exceções conhecidas em 2026-12-04 são as cinco funções de página que espelham o nome da pasta da rota: `Sobre`, `Experiencia`, `Projetos`, `Contato` e `Caso` (a de `projetos/[slug]`), em `src/app/[locale]/`. `Home` e `Journal` já são iguais nos dois idiomas.
- As pastas de rota em português (`sobre`, `experiencia`, `projetos`, `contato`) e o segmento `nao-encontrada` (`src/i18n/knownRoutes.ts`) vêm da decisão de URL, abaixo.
- Testes de `src/repo` com nome em português (`cspViolacoes.test.ts`, `semTailwind.test.ts`) e variáveis locais de teste seguem o nome do script ou do assunto que testam; não se renomeiam. Nome novo de teste, de variável e de função em `src/` segue em inglês.
- `scripts/` pode ter nome em português. Hoje: `gerar-icones`, `csp-violacoes`, `medir-web-vitals` e `subset-fonte-jp`; os de nome em inglês (`release-tag`, `smoke`) continuam como estão. Não se renomeia o que já existe.
- Fixtures de teste podem ter nome em português, como `src/journal/fixtures/cabecalho-invalido/`.
- Motivo: renomear as quatro páginas e os scripts mexeria em imports, `npm run` e documentação, sem ganho de leitura. Código novo em `src/` segue em inglês.

## Idioma dos caminhos da URL (#239)

Decisão do Paulo, 2026-12-04: **manter os caminhos em português nos dois idiomas** (`/en/sobre`, `/en/projetos/...`, `/en/experiencia`, `/en/contato`). Os artigos usam o mesmo slug em `nome.pt.mdx` e `nome.en.mdx`. É escolha, não esquecimento.

- Traduzir os quatro caminhos estáticos em português (`sobre`, `projetos`, `experiencia`, `contato`; `journal` já é igual nos dois idiomas) exigiria `pathnames` no `defineRouting` do next-intl, redirects permanentes dos caminhos atuais e ajustes no Proxy (`knownRoutes`), no `buildAlternates` e no sitemap. Traduzir o slug de artigo exigiria uma chave explícita entre os dois arquivos. Risco médio e URLs já indexadas, com ganho pequeno num portfólio.
- O que a recomendação do Google diz sobre URL no idioma do público **não foi pesquisado** nesta decisão. Se a audiência em inglês passar a pesar, reabrir com a fonte primária e a data.
- Se for traduzir um dia: issue de implementação com teste vermelho, redirects permanentes dos caminhos antigos e conferência do hreflang e do sitemap.
- Conferido em produção em 2026-12-04, em `https://paulocampos.dev.br`: `canonical` e `hreflang` (`en`, `pt-BR` e `x-default`) de `/pt`, `/en/sobre` e `/pt/projetos/plataforma-de-servicos` saem com o domínio real, e o HTML de `/pt` não tem `localhost`; o sitemap tem 34 URLs, todas no domínio. **Não conferido:** a URL emitida pelas previews da Vercel (`siteUrl` usa `NEXT_PUBLIC_SITE_URL`, depois `VERCEL_ENV`, depois `VERCEL_URL`), que exigiria um deploy de preview.
