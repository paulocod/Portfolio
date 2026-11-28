# AGENTS.md

Portfolio pessoal em Next.js (App Router), TypeScript, Tailwind e next-intl, com deploy na Vercel.

## Comandos

- `npm run dev`: servidor local (turbopack).
- `npm run -s verify`: lint, format:check e type-check juntos, todos sempre executados. Rodar antes de dizer que terminou. Passou = código de saída 0.
- `npm run check` e `npm run type-check`: as duas partes separadas.
- `npm run lint:fix` e `npm run format`: corrigem lint e formatação.
- `npm run build`: build de produção. Rodar quando mexer em `next.config.mjs`, rotas ou i18n.
- Não há testes automatizados. A verificação é `verify` e `build`.

## Estrutura

- `src/app/[locale]/`: layout, página e `not-found`. Toda rota fica sob o locale.
- `src/components/` e `src/components/sections/`: componentes e seções da home.
- `src/data/`: conteúdo em dados (`projects.ts`, `skills.ts`, `contactButtons.ts`).
- `src/messages/pt.json` e `src/messages/en.json`: textos traduzidos.
- `src/middleware.ts`: locales `en` e `pt`, padrão `en`, prefixo sempre presente.
- `i18n.ts` (raiz) carrega as mensagens do next-intl.
- Alias `@/*` aponta para `src/*`.

## Regras

- Todo texto visível vai nos dois arquivos de `src/messages/`, com a mesma chave. Nunca texto fixo no componente.
- Estilo vem do Prettier (`.prettierrc`: ponto e vírgula, aspas simples, vírgula final es5). O lint falha se divergir, então não ajustar à mão.
- TypeScript em modo `strict`. Sem `@ts-ignore`. O único `any` do repo é a prop `t` das seções em `src/components/sections/`; não criar outros.
- Acessibilidade e SEO fazem parte do projeto (foco visível, contraste, metadados). Não remover.
- Imagens novas em `public/imgs/`, usando `next/image`.
- Sem comentários no código.
- Não editar `package-lock.json` à mão e não commitar `.env`. As variáveis estão em `.env.example`.

## Commits e PR

- Conventional Commits, só o cabeçalho: sem corpo, sem `Co-Authored-By`.
- O título do PR segue o mesmo formato (o merge é squash pelo título).
- Um assunto por commit. Cada commit passa em `npm run -s verify`.
- Antes do PR: `npm run -s verify` e `npm run build`.

## CI

`.github/workflows/ci.yml` roda lint, format:check, type-check, build e `npm audit` com Node 20 em push e PR para `main` e `dev`.

## Armadilhas conhecidas

- O README cita Next 14, mas o `package.json` usa Next 15. Valem o `package.json` e o código.
