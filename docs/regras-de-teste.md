# Regras de teste

Estado medido em 2026-12-03 (commit 2742d12): `npm test` roda 195 arquivos e 2677 testes em 11,6 s, no ambiente `node`, sem DOM. O Vitest vem de `vitest.config.ts`.

## Isolamento

O `isolate` fica ligado (o padrão do Vitest). Há estado de módulo no código (`createThemeStore`, `useMotion`, `useMedia`), e estado compartilhado entre arquivos de teste é risco real. O Vitest sugere `isolate: false` para ganhar cerca de 6 s (medida da issue #251); não foi testado aqui. Só reavaliar se o tempo da suíte virar problema, e então com a suíte inteira passando em ordem aleatória.

## Cobertura

Não há cobertura configurada e ela não é portão do CI. Muitos testes leem código-fonte como texto (`readFileSync`, 101 arquivos em 2026-12-03, classificados em `docs/testes-que-leem-codigo.md`): a cobertura contaria como "coberta" uma linha que só foi procurada num texto, sem executar nada. Cobertura de linhas só passaria a valer depois de a #248 separar o que prova comportamento do que prova conformidade de arquivo.

## Regressão visual

Fora de escopo por ora. A cena 3D e as animações tornam a captura instável, e o projeto não tem baseline de imagem.

## Como renderizar páginas e componentes

Os testes renderizam no servidor, sem navegador. Medido em 2026-12-03: 50 arquivos usam `renderToString` e 1 usa `renderToStaticMarkup`. A issue #251 pede registrar `renderToStaticMarkup` como o método para páginas estáticas; a prática do repositório é a outra. A escolha fica pendente de decisão do Paulo, e este documento não impõe nenhuma das duas até lá.

## E2E (Playwright)

Cinco fluxos em `e2e/` (mais o axe, abaixo, e `errors.spec.ts`, que injeta falha no navegador para provar o `error.tsx` e o `global-error`), só no Chromium, contra o build de produção (`next start`): tema persistente depois de recarregar, troca de idioma mantendo caminho, query e hash, abrir e fechar o cargo por teclado e pelo clique no corpo, cópia do e-mail e artigo com vídeo. São os fluxos da #249: comportamentos de cliente sem prova em navegador. Idioma e cargo substituem candidatos listados em `docs/testes-que-leem-codigo.md`. O artigo `observabilidade-na-pratica` é fixture do vídeo: renomear, despublicar ou tirar o vídeo dele quebra o E2E.

- Para rodar local: `npx playwright install chromium` (uma vez), `npm run build` e `npm run e2e`. O servidor de teste usa a porta 3100, para não colidir com o `npm run dev`; um `next start` já rodando nela é reaproveitado, então ele precisa ser do build atual.
- No CI é o job `E2E` do `ci.yml`: `npm ci` completo (o Playwright é dependência de desenvolvimento), Chromium com cache, build e `npm run e2e`, com limite de 10 minutos. **Não é check obrigatório** da proteção de branch: depende do download do Chromium e de rede externa, e um flake não deve travar merge. Se falhar, aparece vermelho no PR. Decidir se vira obrigatório depois de algumas semanas estável.
- O `e2e/currentPage.spec.ts` trava a marca da página atual além da cor (1.4.1): sublinhado no menu mobile e no Contato, negrito e barra no desktop. Renomear `.mobile-menu__label`, `.site-nav__link` ou `.site-cta` quebra o spec.
- O `e2e/a11y.spec.ts` roda o axe nas rotas principais; regras, exceção e limites em `docs/acessibilidade-axe.md`.
- Sem `retries`, de propósito, para enxergar flake. Animações reduzidas no contexto de teste. Sem regressão visual e sem cobertura como portão.
- Armadilhas já encontradas: o Chromium de teste usa esquema de cor claro (o site segue o sistema; o spec do tema fixa `colorScheme: 'dark'`); clicar antes da hidratação não aciona o JavaScript (`e2e/hydration.ts` espera o React marcar o elemento); o nome acessível do botão de copiar muda depois do clique, então o localizador aceita os dois nomes; o controlador da cópia nasce num efeito, depois da hidratação, então o clique é repetido até o aviso aparecer (`toPass` com limite de 10 s).

## Limites conhecidos

- `src/about/stackHref.test.tsx` prova que o destino de cada item da stack lista o item só quando o destino é um estudo de caso. Quando o destino é `/projetos` (lista inteira ou filtrada por tema), os cartões mostram `tags` escolhidas à mão e não a `stack` do projeto, então o destino não garante que o item apareça. O `it.todo` que descrevia isso foi removido em 2026-12-03 porque o teste não passaria hoje; o comportamento fica como limite conhecido, não como pendência.
- A regra de ler código-fonte (só conformidade de arquivo e regra de CSS) e a lista dos testes candidatos a E2E estão em `docs/testes-que-leem-codigo.md`.
- Comportamento de cliente (foco devolvido ao botão, `beforematch`, tema persistente depois de recarregar) não roda em navegador nos testes unitários. As issues #248 e #249 tratam de classificar os testes que leem código-fonte e de cobrir esses fluxos com Playwright.
