# Componentes base

Resultado da #120. Ficam em `src/ui/`, um arquivo `.tsx` e um `.css` por componente. Cada componente importa o próprio CSS, então basta importar o componente. Nenhum texto é fixo: rótulos e conteúdo vêm por props, e a página tira o texto do i18n dela.

A troca dos estilos soltos de cada página por estes componentes é feita na issue da página (#122 a #130).

## Componentes

| Componente    | Import             | Elemento                                          | Props principais                                                                                        |
| ------------- | ------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `Button`      | `@/ui/Button`      | `button`                                          | `variant` (`primary`, padrão, ou `secondary`), `type`, `disabled`                                       |
| `ButtonLink`  | `@/ui/ButtonLink`  | `Link` do Next; desabilitado, `button` sem `href` | `href`, `variant`, `disabled`, `className`                                                              |
| `FilterChip`  | `@/ui/FilterChip`  | `button` com `aria-pressed`                       | `pressed`, `type` (`button`, padrão, ou `submit`), `onClick`, `disabled`                                |
| `Tag`         | `@/ui/Tag`         | `span`                                            | `children`, `variant` (`filled`, padrão, ou `outline`)                                                  |
| `ViewToggle`  | `@/ui/ViewToggle`  | `fieldset` com dois `button` e `aria-pressed`     | `value` (`grid` ou `list`), `onChange`, `name`, `values`, `label`, `gridLabel`, `listLabel`, `disabled` |
| `SearchField` | `@/ui/SearchField` | `label` + `input type="search"`                   | `label`, `hideLabel`, `id`, e os atributos de `input`                                                   |
| `IconButton`  | `@/ui/IconButton`  | `button` com `aria-label`                         | `label`, `icon`, `onClick`, `disabled`                                                                  |

Link com cara de botão: use `ButtonLink`. Desabilitado, ele renderiza um `Button` com `disabled` e sem `href`, então clique e Enter não navegam e o controle sai da ordem de tabulação. Ativo, o `prefetch` vem desligado, como nos outros links do site; passe `prefetch` para mudar. As outras props do `Link` (`aria-label`, `target`, `rel`, `onClick`, `scroll` e afins) chegam ao `<a>`; desabilitado, só o `aria-label` passa para o `button`. `buttonClassName(variant)`, exportado de `@/ui/Button`, fica para o `ButtonLink` e para casos sem estado desabilitado.

`IconButton` recebe função por prop, então quem o usa é um componente cliente. `FilterChip` e `ViewToggle` também, quando trocam o estado por `onClick` ou `onChange`. Para funcionar sem JavaScript, os dois entram num formulário GET (#124): o `FilterChip` com `type="submit"`, `name` e `value`; o `ViewToggle` com `name`, e aí os dois botões viram `type="submit"` com o valor de `values` (ou `grid` e `list`), sem `onChange`. Assim funcionam no servidor, e o estado vem da URL. `Tag`, `Button` sem `onClick` e `SearchField` sem `onChange` funcionam também no servidor. Os ícones vêm de `@phosphor-icons/react/ssr`, que roda nos dois lados.

## Estados

Fonte: artboard "Componentes, estados" do artifact "Portfólio, decisões finais" (#154).

| Estado       | Regra                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repouso      | `Button` principal sem borda, fundo `--accent`, texto `--on-accent`; secundário com fundo `--surface` e borda `--border`; os dois com 52px de altura e a sombra dura `--shadow-2` (6px, `--shadow`). Chip com borda `--border`, fundo transparente e sem espaçamento de letra, como no artboard (39px de altura). Vista: grupo com borda `--border` e `--shadow-2`, botões de 46px no `--bg` separados por uma linha `--border`. Busca: caixa de 46px com borda `--border` e fundo `--surface`. `IconButton` de 40px, borda `--border`, fundo `--surface`. |
| Hover        | `Button` sobe 4px na diagonal (`translate(-4px, -4px)`) em 160ms e a sombra fica; chip, vista e `IconButton` ganham fundo `--elevated`; a busca passa a borda para `--text`. Só com `(hover: hover)`.                                                                                                                                                                                                                                                                                                                                                      |
| Foco         | `outline: 3px solid var(--focus)` com 3px de afastamento, em `:focus-visible`. Na busca, a caixa fica com borda `--focus` e anel de 3px (`box-shadow`) quando o campo tem foco.                                                                                                                                                                                                                                                                                                                                                                            |
| Pressionado  | `Button` afunda 4px na diagonal (`translate(4px, 4px)`) sem sombra; chip, vista e `IconButton` ligados (`aria-pressed="true"`) ficam com fundo `--text` e texto `--bg`; no clique, chip e vista ganham `--surface` e `IconButton` fica com `--text`.                                                                                                                                                                                                                                                                                                       |
| Erro         | Busca com `aria-invalid="true"` no campo: borda `--accent`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Desabilitado | Contorno pontilhado da borda de controle, fundo transparente, sem sombra, texto `--text-2`, cursor `not-allowed`, sem hover nem deslocamento. Na vista e na busca o pontilhado fica no grupo e na caixa. Chip e vista desabilitados e ligados mantêm uma barra de `--text-2` no pé.                                                                                                                                                                                                                                                                        |

`Tag` não é controle: não tem hover, foco nem cursor. A preenchida tem borda `--divider`, fundo `--elevated` e texto `--text`; a de contorno (`variant="outline"`) não tem fundo e é mais baixa.

## Toque e movimento

- Botão (52px), vista (46 por 46px) e busca (46px) já passam de 44px em qualquer ponteiro. Com `(pointer: coarse)`, chip tem pelo menos 44px de altura e `IconButton`, 44 por 44px.
- Com `prefers-reduced-motion: reduce` ou com as animações paradas pelo botão do site (`html[data-motion="reduced"]`), o `Button` não se desloca no hover nem no clique, e nenhum componente tem transição. A sombra fica; só o deslocamento sai. A transição com a pausa do site vem da regra global de `src/motion/motion-off.css`.

## Tokens

Só tokens de `src/styles/tokens.css`: cor, `--bw`, `--radius-0`, `--shadow-2`, fontes e a escala `--space-*`. Nenhum token novo. Espaços do desenho trocados pelo token mais próximo (regra de `docs/redesign-decisoes.md`): padding do botão 26px → `--space-4` (24); chip 9px 16px → `--space-2` `--space-3`; tag 3px 10px → `--space-1` `--space-2`; tag de contorno 1px 8px → `0` `--space-2`; busca 12px de gap → `--space-3` (16).

## Testes

Cada componente tem `<Nome>.test.tsx` com o HTML renderizado no servidor e as regras do CSS lidas por `src/ui/cssRules.ts`, que separa as regras por media query.
