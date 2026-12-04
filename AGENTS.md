<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Projeto

Portfólio do Paulo Campos, em pt e en, com Next.js, TypeScript e CSS com tokens. Node 24.

## Comandos

- `npm run dev`: servidor local.
- `npm run lint`, `npm run type-check`, `npm test`: o que o CI confere.
- `npm run build` e `npm run smoke`: build de produção e rotas.

## Regras

- Sem comentários no código.
- Cor, espaço e fonte vêm dos tokens em `src/styles/tokens.css`. Valores soltos não passam.
- `--border` é de controle (campo, botão); `--divider` é decorativa (cartão, divisória). A sombra é dura e neutra (`--shadow`).
- Componentes de `src/ui` e as classes deles; alvo de toque de 44px no mínimo.
- Respeitar `prefers-reduced-motion`. 3D sempre com plano estático e o texto renderizado no servidor.
- Rubik Glitch só na 404. O blog fica em `/journal`.
- Todo texto vai em `src/messages`, nos dois idiomas.
- PR contra `dev`, título em Conventional Commits. A `main` só recebe a `dev` por merge commit.

## Mais

Convenções de nome de arquivo, `type`, barrel e idioma dos nomes e das URLs em `docs/convencoes-de-codigo.md`; camadas de import entre pastas em `docs/camadas-de-import.md`; decisões e mapa de tokens em `docs/redesign-decisoes.md`; componentes em `docs/componentes-base.md`; movimento em `docs/movimento.md`; lançamento em `docs/release.md`.
