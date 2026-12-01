# Componentes base

Resultado da #120. Ficam em `src/ui/`, um arquivo `.tsx` e um `.css` por componente. Cada componente importa o próprio CSS, então basta importar o componente. Nenhum texto é fixo: rótulos e conteúdo vêm por props, e a página tira o texto do i18n dela.

A troca dos estilos soltos de cada página por estes componentes é feita na issue da página (#122 a #130).

## Componentes

| Componente    | Import             | Elemento                                          | Props principais                                                                                        |
| ------------- | ------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `Button`      | `@/ui/Button`      | `button`                                          | `variant` (`primary`, padrão, ou `secondary`), `type`, `disabled`                                       |
| `ButtonLink`  | `@/ui/ButtonLink`  | `Link` do Next; desabilitado, `button` sem `href` | `href`, `variant`, `disabled`, `className`                                                              |
| `FilterChip`  | `@/ui/FilterChip`  | `button` com `aria-pressed`                       | `pressed`, `type` (`button`, padrão, ou `submit`), `onClick`, `disabled`                                |
| `Tag`         | `@/ui/Tag`         | `span`                                            | `children`                                                                                              |
| `ViewToggle`  | `@/ui/ViewToggle`  | `fieldset` com dois `button` e `aria-pressed`     | `value` (`grid` ou `list`), `onChange`, `name`, `values`, `label`, `gridLabel`, `listLabel`, `disabled` |
| `SearchField` | `@/ui/SearchField` | `label` + `input type="search"`                   | `label`, `hideLabel`, `id`, e os atributos de `input`                                                   |
| `IconButton`  | `@/ui/IconButton`  | `button` com `aria-label`                         | `label`, `icon`, `onClick`, `disabled`                                                                  |

Link com cara de botão: use `ButtonLink`. Desabilitado, ele renderiza um `Button` com `disabled` e sem `href`, então clique e Enter não navegam e o controle sai da ordem de tabulação. Ativo, o `prefetch` vem desligado, como nos outros links do site; passe `prefetch` para mudar. As outras props do `Link` (`aria-label`, `target`, `rel`, `onClick`, `scroll` e afins) chegam ao `<a>`; desabilitado, só o `aria-label` passa para o `button`. `buttonClassName(variant)`, exportado de `@/ui/Button`, fica para o `ButtonLink` e para casos sem estado desabilitado.

`IconButton` recebe função por prop, então quem o usa é um componente cliente. `FilterChip` e `ViewToggle` também, quando trocam o estado por `onClick` ou `onChange`. Para funcionar sem JavaScript, os dois entram num formulário GET (#124): o `FilterChip` com `type="submit"`, `name` e `value`; o `ViewToggle` com `name`, e aí os dois botões viram `type="submit"` com o valor de `values` (ou `grid` e `list`), sem `onChange`. Assim funcionam no servidor, e o estado vem da URL. `Tag`, `Button` sem `onClick` e `SearchField` sem `onChange` funcionam também no servidor. Os ícones vêm de `@phosphor-icons/react/ssr`, que roda nos dois lados.

## Estados

| Estado       | Regra                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repouso      | `Button` tem sombra dura deslocada de 4px, como no desenho (#150): o principal tem fundo `--accent`, contorno `--on-accent` e sombra `--text`; o secundário tem fundo transparente, borda `--text` e sombra `--divider`. O artboard da Home no desktop usa 5px no hero e 6px no "Escrever"; a #150 fixou 4px. Vale nos dois temas: no claro, o principal troca o contorno `--accent` por `--on-accent` (`#080909`) e ganha sombra `#1C1F22`; o secundário troca a borda `--border` por `--text` (`#1C1F22`) e ganha sombra `#CDC8BC`. |
| Hover        | `Button` sobe 4px em 160ms e a sombra acompanha, sem mudar de tamanho; chip, vista e busca passam a borda para `--text`; `IconButton` inverte as cores. Só com `(hover: hover)`.                                                                                                                                                                                                                                                                                                                                                      |
| Foco         | `outline: 3px solid var(--focus)` com 3px de afastamento, em `:focus-visible`.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Pressionado  | `Button` volta ao lugar sem sombra; chip e vista ligados (`aria-pressed="true"`) ficam com fundo `--text`; no clique, chip e vista ganham `--surface` e `IconButton` fica no `--accent`.                                                                                                                                                                                                                                                                                                                                              |
| Desabilitado | Contorno pontilhado (`border-style: dotted`), fundo transparente, sem sombra, texto `--text-2`, cursor `not-allowed`, sem hover. Chip e vista desabilitados e ligados mantêm uma barra de `--text-2` no pé.                                                                                                                                                                                                                                                                                                                           |

`Tag` não é controle: não tem hover, foco nem cursor.

## Toque e movimento

- Com `(pointer: coarse)`, todo controle tem pelo menos 44px de altura; `IconButton` e os botões de vista, 44 por 44px.
- Com `prefers-reduced-motion: reduce` ou com as animações paradas pelo botão do site (`html[data-motion="reduced"]`), o `Button` não sobe no hover e nenhum componente tem transição. A sombra parada fica; só o deslocamento sai. O CTA do header (`.site-cta`) segue a mesma regra.

## Tokens

Só tokens de `src/styles/tokens.css`: cor, `--bw`, `--radius-0`, fontes e a escala `--space-*`. A sombra do botão é `4px 4px 0` com a cor do token (`--text` ou `--divider`), como o CTA do header. Nenhum token novo.

## Testes

Cada componente tem `<Nome>.test.tsx` com o HTML renderizado no servidor e as regras do CSS lidas por `src/ui/cssRules.ts`, que separa as regras por media query.
