<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Projeto

Portfólio do Paulo Campos, em pt e en. Next.js (App Router), TypeScript estrito, Tailwind 4, Node 24. Projeto solo.

## Comandos

- `npm run dev`: servidor local.
- `npm run lint`: Biome. `npm run lint:fix` corrige.
- `npm run type-check`: tsc no `tsconfig.json` (app e testes) e em `e2e`. O `next build` usa o `tsconfig.build.json`, sem testes nem stories.
- `npm test`: Vitest, projetos `node` e `dom`. Um arquivo: `npx vitest run caminho/do.test.tsx`.
- `npm run camadas`: dependency-cruiser, confere as regras de importação.
- `npm run storybook`: Storybook na porta 6006. `npm run build-storybook` gera o estático.
- `npm run build`: build de produção. `npm run e2e` usa o build e sobe o servidor sozinho. `npm run smoke` e `npm run csp` rodam só esses specs.

Antes de dizer que terminou: `lint`, `type-check`, `test` e `camadas` verdes, com a saída na mão.

## Estrutura

```
src/app          rotas e layouts (só compõe)
src/features     uma pasta por assunto: about, case, contact, experience, home, journal, notfound, projects
src/components   compartilhados: ui (base), layout (header, footer, effects), wireframe
src/lib          infraestrutura: content, fonts, i18n, motion, observability, reveal, scene, seo, theme, transition, utils
src/messages     textos, uma pasta por idioma (pt, en)
src/styles       tokens.css (variáveis e @theme) e globals.css (reset, animações, variantes)
e2e              Playwright
.storybook       configuração do Storybook
content/journal  artigos em MDX
```

Regras de importação, conferidas pelo `npm run camadas`:
- Feature não importa outra feature.
- `components` e `lib` não importam `features`. Ninguém importa `app`.
- `three` e `@react-three` só entram por `src/lib/scene/IsoCanvas.tsx`.
- Imports sempre com `@/`, nunca `../`.

## Testes (troféu, não pirâmide)

- Integração é a maior parte: `*.dom.test.tsx` (jsdom + Testing Library). Renderiza o componente de verdade, interage e consulta por papel e nome acessível, como a pessoa usa.
- Unitário só para lógica pura (parse, geometria, cálculo) e para código de servidor que roda em Node (rotas, metadata, proxy): `*.test.ts(x)`.
- e2e (Playwright) para poucos fluxos críticos e para o que o jsdom não calcula: `@media`, `:hover`, medida real, CSP, axe.
- Seletor de teste é papel, texto ou `data-*`, nunca classe. Estilo calculado (`@media`, `:hover`, medida) vai para o e2e: o jsdom não calcula o Tailwind.
- Não escrever teste que lê código-fonte, CSS ou configuração como texto. Se só confere que um arquivo contém uma string, não é teste.
- Teste novo precisa falhar quando o código quebra: plante a quebra, veja o teste falhar, restaure.
- Texto da UI vem de `@/messages` no teste, nunca copiado.

## Estilo de código

- Sem comentários, em nenhuma forma. O nome e a estrutura explicam; o porquê vai na descrição do PR.
- Estilo é utilidade do Tailwind, sem CSS por componente. Cor, espaço e fonte vêm dos tokens de `src/styles/tokens.css` (`p-3`, `text-label`, `bg-surface`); valor arbitrário só quando não há token.
- Classe é string completa, nunca montada por interpolação (o Tailwind não a enxerga). Combine com `cn` para não conflitar.
- Movimento: variantes `motion-on` e `motion-off`. Também há `js` e `light`.
- `--border` é de controle (campo, botão); `--divider` é decorativa (cartão, divisória). A sombra é dura e neutra (`--shadow`).
- Componente de `src/components/ui` e `layout` tem `Nome.stories.tsx` ao lado, com os textos de `@/messages` e sem comentário. Story não é teste; o addon de a11y mostra violações no Storybook.
- Use os componentes de `src/components/ui` e as strings de `ui/styles.ts` (`focusRing`, `colorTransition`). Alvo de toque de 44px no mínimo (o e2e confere no celular).
- Todo texto vai em `src/messages`, nos dois idiomas.
- Respeitar `prefers-reduced-motion`. 3D sempre com plano estático e o texto renderizado no servidor.
- Rubik Glitch só na 404. O blog fica em `/journal`.

## Git e PR

- Conventional Commits, só o cabeçalho, sem corpo. Tipo certo (`ci:` para workflow, `test:` para teste).
- Commits atômicos: uma mudança lógica por commit, cada um compilando e passando no lint.
- PR contra `dev`, título em Conventional Commits (o merge é squash pelo título). A `main` só recebe a `dev` por merge commit.

## Limites

Sempre:
- Rodar os comandos de verificação antes de entregar.
- Ler o guia em `node_modules/next/dist/docs/` antes de usar uma API do Next.

Perguntar antes:
- Adicionar dependência, mudar workflow de CI, `next.config.ts` ou os headers de segurança.
- Apagar ou renomear em massa.

Nunca:
- Push direto na `main` ou na `dev`, force push, ou pular hooks.
- Commitar `.env` ou segredo.
- Reintroduzir framer-motion ou Swiper.
