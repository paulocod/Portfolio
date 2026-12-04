# Acessibilidade automatizada: axe no CI

O `e2e/a11y.spec.ts` roda o axe-core 4.10.2 (versão fixa, a mesma da rodada de 2026-11-30) no job `E2E` do CI, contra o `next start`. Cobre 8 páginas (home, sobre, experiência, projetos, uma página de projeto, contato, `/journal` e um artigo), em pt e en, nos temas escuro e claro, em 1280 px. São 32 casos.

As regras são as das tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` e `best-practice` (99 regras na 4.10.2). Qualquer violação derruba o spec e imprime a regra e o seletor.

## Por que os scripts de `docs/a11y/` continuam

O axe entra para barrar regressão a cada PR. Os scripts ficam para a matriz completa sob demanda. Na rodada de 2026-12-01: `auditar-dom.mjs` em 36 rotas do sitemap, 3 larguras e 2 temas; `medir-reflow.mjs` nas mesmas rotas em 6 larguras, com zoom e espaçamento, sem variar o tema, porque verificam coisas que as regras do axe não cobrem. Comparação feita lendo os scripts e a lista de regras da 4.10.2 (as 99 acima):

| O que | Script | Axe 4.10.2 |
| --- | --- | --- |
| Reflow em 320 px e zoom de 400% (1.4.10), espaçamento de texto (1.4.12), texto cortado, palavra quebrada | `medir-reflow.mjs` | Não mede. `avoid-inline-spacing` só olha `!important` inline |
| Contraste da borda de controle (1.4.11, 3:1) | `auditar-dom.mjs` | Não cobre contraste de elemento não textual |
| Contraste do traço de texto só com contorno | `auditar-dom.mjs` | `color-contrast` usa `-webkit-text-stroke-color` como cor do texto quando o traço tem 0,03em ou mais (`axe.js`, opção `textStrokeEmMin`); abaixo disso não cobre |
| Alvo de toque de 44 px | `auditar-dom.mjs` | `target-size` confere o mínimo de 24 px do WCAG 2.2 |
| Trecho em japonês com `lang="ja"` | `auditar-dom.mjs` | `valid-lang` valida o valor do atributo, não exige que ele exista |
| `lang` da página igual ao prefixo da rota (`/pt`, `/en`) | `auditar-dom.mjs` | `html-has-lang` e `html-lang-valid` só checam que existe e é válido |
| Um único `h1` | `auditar-dom.mjs` | `page-has-heading-one` exige pelo menos um |
| `nav` sempre com nome, ids duplicados em geral, `aria-pressed` em chips, SVG sem `aria-hidden` nem nome | `auditar-dom.mjs` | `landmark-unique` só acusa nome repetido, a regra de id duplicado geral não está na lista, o resto não tem regra |

O axe cobre o que os scripts não verificam: validade de ARIA (papéis, atributos, filhos e pais obrigatórios), aninhamento de landmarks, `region`, rótulos de formulário, `frame-title`, listas e tabelas, `meta-viewport`, `bypass` e `skip-link`.

Limite da comparação: foi feita pela leitura dos scripts e das regras, não rodando os dois sobre as mesmas rotas. O que os scripts acham a mais ou a menos no site hoje não foi medido.

## Exceções conhecidas

Nenhuma hoje. `KNOWN` no spec está vazio. A única que existiu, `landmark-complementary-is-top-level` (`<aside>` dentro de `<article>` em projeto e artigo), foi removida na #277: em `CasePage` o `<article>` virou a coluna principal, irmã do `<aside>`, e em `PostPage` o cabeçalho ficou fora do `<article>`, que se nomeia pelo `h1` com `aria-labelledby`. O DOM mudou de ordem, mas as classes e os filhos do grid são os mesmos, e nenhum CSS do repo seleciona por tipo de elemento (`article`, `aside`, `div`), então a renderização não muda. Conferido uma vez, na #277, com screenshot antes e depois (duas páginas, 1440 e 390 px, tema escuro e claro): zero pixel de diferença. Essa captura não está versionada. No post, data, autor e resumo ficam fora do `<article>`, que se nomeia pelo `h1`: é a troca por não mexer no CSS.

Uma exceção nova só entra em `KNOWN` com o alvo exato, e o spec exige que esse alvo ainda seja acusado, uma vez: se for corrigido, remover a exceção passa a ser obrigatório. Ela precisa de issue própria registrada aqui.

## O que a automação não prova

- Não há leitor de tela real (NVDA, VoiceOver, Orca, TalkBack) no CI nem na rodada manual.
- O axe automatizado cobre só parte dos critérios do WCAG, e quanto não foi medido neste projeto. Foco visível, ordem de foco, sentido do texto alternativo, legendas, uso de cor e teclado precisam de olho humano.
- O spec vê só o estado inicial da página: menu móvel fechado, vídeo ainda sem `iframe` (o `frame-title` não roda nessas rotas), cena 3D no plano estático por causa do movimento reduzido do teste. O `incomplete` do axe (por exemplo, contraste de texto sobre a cena) é descartado.
- Uma largura (1280 px) e as rotas principais: o resto fica na matriz sob demanda dos scripts.
- Passar no axe não é conformidade com o WCAG 2.2 AA.
