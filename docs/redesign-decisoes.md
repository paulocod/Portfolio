# Redesign: decisões e mapa de tokens

Resultado da #115. Fonte do desenho: artifact privado "Portfólio, decisões finais" (página "Mapa de tokens"). Este documento fixa o que vale no código quando o desenho e o código divergem. Valores hexadecimais do desenho foram lidos do mapa em 2026-12-01.

## Decisões

| Tema                                   | Decisão                                                                                                                                                                                  | Motivo                                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Tema claro: cor de destaque            | Vale o desenho (#161): `--accent` e `--accent-text` `#C2410C`, `--on-accent` `#FFFFFF`.                                                                                                  | Decisão do Paulo em 2026-12-01: manter o tema claro original do desenho. Substitui a decisão da #115 (`#FF4D00`, `#B52F00` e `#080909`). |
| Tema claro: `--surface` e `--elevated` | Vale o desenho (#161): `--surface` `#FBFAF6`, mais claro que o fundo, e `--elevated` `#E8E4DA`, mais escuro.                                                                             | Mesmo papel do artboard `TemaClaro`. Substitui a inversão da #115.                                                                       |
| Rota do Blog                           | `/journal`, com a aba chamada Journal. Posts em `/journal/<slug>`, qualquer tipo (artigo, vídeo, lab). `/lab` e `/escrita` redirecionam de forma permanente para `/journal`, em pt e en. | Decisão do Paulo. O rótulo "Blog" do desenho passa a "Journal". O plano antigo dizia `/escrita`.                                         |
| Menu no topo                           | Em todas as páginas.                                                                                                                                                                     | É onde ficam tema, idioma e a pausa das animações.                                                                                       |
| Escala tipográfica                     | O desenho é a referência. O letter-spacing continua por nível, como no código.                                                                                                           | Títulos de página maiores, como no quadro, sem perder a hierarquia por nível.                                                            |
| Espaçamento                            | Todo valor do desenho se encaixa na escala `--space-1..10`. Nenhum token novo de espaço.                                                                                                 | Só 35% dos valores do desenho já estava na escala. Empate vai para o valor maior.                                                        |
| Tablet e laptop (768 e 1024)           | Regras abaixo aprovadas.                                                                                                                                                                 | Sem quadro desenhado; viram critério da #133.                                                                                            |

Efeito nas issues já criadas: onde elas dizem `/blog` (por exemplo #71, #72, #113, #127 e #128) o texto precisa passar para `/journal`. A edição no GitHub só sai com o "pode" do Paulo.

## Reversão da #150 (#154)

Decisão do Paulo em 2026-12-01: a #150 foi revertida porque usou o artifact antigo do design ("Portfólio Paulo Campos", fundo `#080909` e texto `#F0EEE9`). O artifact vigente é "Portfólio, decisões finais" (https://claude.ai/artifact/Lpt5Pqjbtho7ur7t7i1hmJ), com a paleta Conforto B. Voltam os tokens da #115/#116 (fundo `#14171A`, laranja `#FF5A1A`, cena do Cena.dc, `--fs-display-xl` de 72 a 170 px, do mapa de tokens) e sai o token `--rule`, que não existe no design final: linha estrutural de 2px usa `--divider` e a faixa dupla do rodapé usa `--border`. Os componentes de `src/ui` seguem o artboard "Componentes, estados" (`docs/componentes-base.md`).

Do mesmo artifact: o item de menu é "Journal", no lugar de "Blog", e a Filosofia continua na Sobre, por decisão do Paulo.

## Cores

Escuro e claro: valores do desenho. O claro foi alinhado na #161.

| Token do código                          | Escuro                                                              | Claro                                                               | Observação                                                                                                                                                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--bg`                                   | `#14171A`                                                           | `#F3F0E9`                                                           |                                                                                                                                                                                                            |
| `--surface`                              | `#1C2024`                                                           | `#FBFAF6`                                                           |                                                                                                                                                                                                            |
| `--elevated`                             | `#252A2F`                                                           | `#E8E4DA`                                                           |                                                                                                                                                                                                            |
| `--text`                                 | `#DCD9D2`                                                           | `#1C1F22`                                                           |                                                                                                                                                                                                            |
| `--text-2`                               | `#A3AAAF`                                                           | `#4A5157`                                                           |                                                                                                                                                                                                            |
| `--divider` (hoje `--border`/linha)      | `#3B4248`                                                           | `#CDC8BC`                                                           | Linha decorativa de cartão e divisória.                                                                                                                                                                    |
| `--border` (controle)                    | `#6B7379`                                                           | `#6F777D`                                                           | Muda de papel: de borda branca de 2px para borda cinza de controle (medido: 3,73:1 no escuro e 4,00:1 no claro sobre `--bg`). Aplicada no escuro e no claro conforme o desenho; não foi pergunta separada. |
| `--accent`                               | `#FF5A1A`                                                           | `#C2410C`                                                           |                                                                                                                                                                                                            |
| `--accent-text`                          | `#FF5A1A`                                                           | `#C2410C`                                                           | O desenho usa `--accent` para texto laranja; no código o texto continua em `--accent-text`, com o mesmo valor.                                                                                             |
| `--on-accent`                            | `#14100C`                                                           | `#FFFFFF`                                                           |                                                                                                                                                                                                            |
| `--success` (`--ok` no desenho)          | `#5FCB91`                                                           | `#1E7B4C`                                                           | Só em ponto de status e borda, nunca em texto.                                                                                                                                                             |
| `--focus`                                | `#6F93FF`                                                           | `#1D4ED8`                                                           |                                                                                                                                                                                                            |
| `--shadow` (novo)                        | `#0C0E10`                                                           | `#B9B3A6`                                                           | Cor neutra da sombra dura.                                                                                                                                                                                 |
| `--accent-glow`, `--accent-clear` (novo) | `color-mix(in srgb, var(--accent) 55%, transparent)`, `transparent` | `color-mix(in srgb, var(--accent) 45%, transparent)`, `transparent` | Só para o pulso do ponto da linha do tempo. O brilho fica no bloco de cada tema, com a força do desenho (0,55 e 0,45).                                                                                     |

As sombras `--shadow-1`, `--shadow-2` e `--shadow-3` passam a usar `--shadow` (neutra) em vez do laranja, nas medidas 3, 6 e 10px. `--accent-hover`, `--secondary`, `--secondary-text`, `--on-secondary`, `--warning` e `--error` ficam, sem uso, para estados futuros.

Contraste conferido na #116 (`colorTokens.test.ts`) e refeito na #161: texto sobre `--bg`, `--surface` e `--elevated` fica acima de 4,5:1 nos dois temas, com uma exceção registrada no claro (seção #161); `--border` e `--focus` acima de 3:1. O `--success` do claro escurecido na #116 (`#1B7346`) volta ao `#1E7B4C` do desenho, porque o `--surface` agora é o claro `#FBFAF6` (5,04:1). O par `--focus` sobre `--text` saiu: só fazia sentido com a borda branca. `--focus` do escuro é `#6F93FF`, o do desenho.

## Tema claro do desenho (#161)

Decisão do Paulo em 2026-12-01: o tema claro segue o artboard `TemaClaro` (laranja escurecido `#C2410C` com texto branco), e não a variante de laranja vivo. Correspondência dos nomes do desenho com os do código: `--line` é `--divider`, `--line-strong` é `--border`, `--ok` é `--success`; `--accent` em texto é `--accent-text`.

Tokens que o desenho não nomeia, no claro:

- `--accent-text` `#C2410C`, igual ao `--accent`, porque o desenho usa o mesmo laranja para texto e preenchimento.
- `--accent-hover`, `--secondary`, `--secondary-text`, `--on-secondary`, `--warning` e `--error` ficam como estavam: o mapa de tokens os marca "sem uso no desenho, manter para estados futuros", e nenhum CSS os usa hoje, exceto `--error` na borda do compartilhar que falhou. O `--accent-hover` do claro (`#FF7A45`) era da família do laranja vivo com texto escuro; com texto branco ele dá 2,59:1, então precisa ser revisto antes do primeiro uso.

O favicon (`src/app/icon.svg`, `favicon.ico` e `apple-icon.png`) continua em `#FF4D00` com o traço `#080909`, porque o Paulo ainda não decidiu alinhá-lo ao laranja do desenho, e alinhar exige regenerar os três arquivos; `icons.test.ts` fixa essas duas cores sem depender do tema.

Contraste medido (`colorTokens.test.ts`), no claro: `--accent-text` sobre `--bg` 4,55:1, sobre `--surface` 4,96:1 e sobre `--elevated` 4,08:1; `--on-accent` sobre `--accent` 5,18:1; `--success` sobre `--elevated` 4,14:1 (só ponto e borda, acima de 3:1).

Exceção conhecida, à espera de decisão do Paulo: `--accent-text` sobre `--elevated` (4,08:1) passa os 3:1 de texto grande e de componente, mas não os 4,5:1 de texto pequeno. No teste é a lista `BELOW_AA_FOR_SMALL_TEXT_PENDING_DECISION`, que falha se o par mudar de razão ou passar a cumprir 4,5:1. Varredura das páginas no claro, em 1440 e 390 px (Home, Sobre, Projetos em grade e lista, Experiência, Contato, Journal, artigo, vídeo e 404), em 2026-12-01: hoje nenhum texto pequeno usa o par. Onde ele aparece:

- Home, faixa corrida (`.home-marquee__cross`): o ✕ de 30 a 44 px bold, texto grande, passa em 3:1.
- Sobre, Stack, a partir de 1024 px: os pontos de nível em `--accent-text` sobre o item em `--elevated`, componente, passam em 3:1.

Regra até a decisão do Paulo: nenhum texto pequeno em `--accent-text` sobre `--elevated`. Texto grande (24 px, ou 18,66 px em bold) e componente podem. `accentOnElevated.test.ts` varre os CSS de `src` e falha se uma mesma regra tiver fundo `var(--elevated)`, cor `var(--accent-text)` e fonte que não seja grande; o caso de texto laranja dentro de um ancestral em `--elevated`, em outra regra, não é pego e fica para a revisão. `--accent` e `--error` sobre os três fundos também são testados com 3:1 de componente, para o caso de `--accent` e `--accent-text` voltarem a ter valores diferentes no claro.

## Fontes

Space Grotesk, Space Mono e Inter ficam. Novo `--font-glitch` (Rubik Glitch), só no numeral da 404 e só na rota dela. O desenho usa Noto Sans JP nos rótulos em japonês. Conferido na #117: o código não a carrega, e os trechos `lang="ja"` usam a fonte do sistema. Resolvido na #143: subset local com só os caracteres dos rótulos, por `next/font/local`, no token `--font-jp` e na regra `:root :lang(ja)` (`docs/performance.md`, seção "Noto Sans JP").

## Escala tipográfica

O desenho é a referência. Os três clamps propostos mantêm a fórmula do arquivo atual (390 a 1440 px):

| Token                                            | Hoje        | Novo                                                                      |
| ------------------------------------------------ | ----------- | ------------------------------------------------------------------------- |
| `--fs-display-xl` (hero, 72 a 170 px)            | 84 a 196 px | `clamp(4.5rem, calc(4.5rem + 98 * ((100vw - 390px) / 1050)), 10.625rem)`  |
| `--fs-display-l` (título de página, 52 a 150 px) | 56 a 120 px | `clamp(3.25rem, calc(3.25rem + 98 * ((100vw - 390px) / 1050)), 9.375rem)` |
| `--fs-h1` (44 a 64 px)                           | 40 a 80 px  | `clamp(2.75rem, calc(2.75rem + 20 * ((100vw - 390px) / 1050)), 4rem)`     |

Correspondência dos demais tamanhos do desenho (desktop) com os tokens do código: 11 px é `--fs-caption`; 12 px, `--fs-label`; 15 px, `--fs-body`; 19 px, `--fs-body-l`; 22 e 26 px, `--fs-h3`; 30, 36 e 44 px, `--fs-h2`; 52 e 64 px, `--fs-h1`. Os três clamps acima foram aplicados na #116. Os máximos de `--fs-h2` (44 px), `--fs-h3` (26 px) e `--fs-body-l` (19 px) foram ajustados ao desenho na #117.

Corpo de leitura de artigo: `--fs-reading` de 17 a 20 px (390 a 1440), `--lh-reading` 1,75 e coluna de até `--measure-reading` (740 px). Ainda não há página de artigo; quando houver, o texto corrido de artigo e de post vai usar esses três tokens, e não o `--fs-body-l`. Os 20 px do máximo são decisão da #117; o desenho tem 19 px no corpo de leitura.

Caixa: títulos de artigo e de post ficam em caixa normal. Maiúsculas só em rótulos (eyebrow, meta, tag, chamada) e em nomes de seção e de página. `articleTitles.test.ts` barra `text-transform: uppercase` nas regras de título de artigo e de post e nos ancestrais conhecidos de cada título (`.lab-featured`, `.lab-featured__main`, `.lab-article`, `.lab-article__link`), a menos que o título declare `text-transform: none`.

Letter-spacing por nível, como no código: `--ls-display-xl` -0,05em, `--ls-display-l` -0,04em, `--ls-h1` -0,03em, `--ls-h2` -0,02em, `--ls-h3` -0,01em. Novos: `--fs-sm` 14 px (botões e campos), `--fs-button` 14 px e `--ls-button` 0,06em. Entrelinha de título entre 0,86 e 0,95.

## Espaço, forma e grade

Regra: o valor do desenho vira o token mais próximo da escala; empate vai para o maior.

No código, padding, margin e gap usam `var(--space-*)`. `noLooseSpacing.test.ts` barra 6, 10, 12, 14, 18, 20 e 22 px, e os mesmos valores em rem (0,375, 0,625, 0,75, 0,875, 1,125, 1,25 e 1,375rem), nessas propriedades, em arquivos `.ts`, `.tsx` e `.css`. Pega CSS, estilo inline (com ou sem unidade), valor arbitrário do Tailwind (também composto, com `calc`, `_` e prefixo negativo), os degraus 1.5, 2.5, 3, 3.5, 4.5, 5 e 5.5 da escala do Tailwind e custom property de espaço (nome com `space`, `gap`, `gutter`, `padding`, `pad`, `margin` ou `inset`) declarada fora do `tokens.css`. Segue o formato do `noLiterals.test.ts`: os CSS de página que ainda têm esses valores estão na lista de legados. Cada issue de página troca os valores do seu CSS pelo token da tabela abaixo e tira o arquivo da lista; o teste falha se um arquivo da lista ficar limpo e continuar nela.

Fica fora da regra, por custo: valor em `em`; custom property de nome genérico (por exemplo `--offset: 10px`) usada depois em padding, margin ou gap, porque pegar isso exige seguir o `var()` até a declaração; e classe do Tailwind montada em tempo de execução, por concatenação de string.

| Desenho (px)   | Token                           |
| -------------- | ------------------------------- |
| 6, 8, 10       | `--space-2` (8)                 |
| 12, 14, 16, 18 | `--space-3` (16)                |
| 20, 22, 24     | `--space-4` (24)                |
| 32             | `--space-5`                     |
| 48             | `--space-6`                     |
| 56, 64         | `--space-7` (64)                |
| 80             | `--page-margin` (80 em 1440 px) |

Já iguais: `--page-margin` (16, 32, 48 e 80 px em 390, 768, 1024 e 1440), `--radius-0` (quinas retas), `--radius-full` (só nos pontos redondos) e os breakpoints 390, 768, 1024 e 1440. Novo: `--bw` (borda de 2px, hoje escrita solta).

## Cena isométrica

Os `--iso-*` passam para os valores do desenho como ponto de partida, com um ajuste: no desenho `--iso-graphite-top` e `--iso-graphite-left` ficaram iguais, e `--iso-platform-left` e `--iso-platform-right` também, o que apaga o sombreado entre as faces. Aplicado na #116: `--iso-graphite-top` ficou `#454C52`, para o topo ser mais claro que a face esquerda. No tema claro a cena mantém as mesmas cores.

Posição no hero (#179): no desktop a cena fica como no `HomeFinal` e no `HomeClaro`, a 36 px do topo do hero e a 40 px da direita do contêiner de 1440, com 600 px de largura. O trecho preso da #97 ancorava a cena no pé do hero (`top: auto; bottom: 0`), e com o hero de 100% da altura da tela ela começava no canto de baixo, abaixo do "CAMPOS". Essa âncora saiu: a cena parte da posição do design e o resto do efeito continua igual (aproximação, sol que se põe e título que sobe com o scroll, e a faixa que passa por cima do hero preso). Com reduzir movimento ou pausa o trecho não prende e a cena fica na mesma posição, parada.

## Navbar, rodapé e botão de topo (#155)

Seguem os artboards Navbar, NavbarM, MenuM, Footer, FooterM e Fab do artifact vigente.

- Navbar: uma barra só, de 70px com a borda de 2px em `--divider`; sai a faixa de cima com o cargo. Links em mono 12px sem numeração e sem sublinhado; o ativo fica em `--accent-text`. Idioma em dois textos (o atual em laranja e bold), tema e pausa no `IconButton` de 40px e o CTA "Contato →" chapado, sem sombra e sem ímã.
- O botão de tema guarda o estado em `aria-pressed`, mas não fica preenchido: o ícone já mostra o tema, e o artboard mostra o botão em repouso no tema escuro.
- Mobile: barra de 64px com o `IconButton` de 44px e o ícone de três linhas. O menu aberto não traz mais o 作品集.
- Rodapé: textos no namespace `Footer`; o e-mail aparece pelo endereço e o currículo como "Currículo (PDF)" / "Resume (PDF)", com o arquivo do idioma.
- Botão de topo: laranja, borda de 2px em `--bg`, sombra dura de 4px em `--text`, a 24px do canto (16px abaixo de 768px).

## Tablet e laptop

- Até 1024 px o menu vira o menu cheio do celular.
- Grades de 3 colunas passam a 2 em 1024 e a 1 em 768.
- Rodapé de 4 colunas passa a 2 abaixo de 1024 px, como o artboard FooterM: marca e sol na largura toda, "Navegar" e "Fora daqui" lado a lado.
- Trajetória de 4 paradas passa a 2 colunas.
- Sobre e Experiência: coluna única abaixo de 1024.

## Testes que acompanham

Devem precisar de ajuste na #116 (hipótese pelo nome, não lidos): `colorTokens.test.ts`, `contrast.test.ts`, `isoTokens.test.ts`, `scaleTokens.test.ts`, `typographyTokens.test.ts` e `noLiterals.test.ts`. A auditoria de `docs/acessibilidade-wcag-2-2-aa.md` é refeita com as cores novas.

## Contato em tela única (#159)

A página segue os artboards `ContatoFinal` e `ContatoM` do design final: sobretítulo, "Vamos conversar?", o e-mail em destaque como link `mailto:`, a fileira "Copiar e-mail", LinkedIn e GitHub, e o status "Aberto a conversas · resposta em até 2 dias úteis". Não há formulário nem lista de canais; a ficha da #129, as outras redes (Medium, DEV, TabNews) e os PDFs do currículo saíram da página porque o desenho final não os tem. O currículo do idioma atual continua no rodapé; DEV e TabNews ficam sem link nas páginas novas.

- Os canais saem de `src/contact/channels.ts`; canal sem endereço não aparece (`withData`). O placeholder `[seu@email]` do desenho não entra.
- No celular o desenho usa 72 px no título, e "CONVERSAR?" não cabe em 390 px; o título usa `min(8.75rem, 15vw)`, que dá 140 px no desktop e cabe dentro da margem de 320 a 768 px.
- "Copiar e-mail" é o único componente de cliente da página (`CopyEmail.tsx`). Sem JavaScript ele não aparece: `.contact-copy` só ganha `display: block` com a classe `js` que o script de boot põe no `html` antes da pintura, então não há salto de layout. O e-mail continua legível e clicável pelo `mailto:`.
- Depois do clique, o botão mostra "Copiado ✓" por 2 s no estilo fantasma, como no artboard `EstadosPagina`, e um `<output aria-live="polite">` escondido anuncia "E-mail copiado.". Se a Clipboard API falhar ou não existir, o e-mail em destaque fica selecionado, o botão mostra "E-mail selecionado" e a região anuncia que dá para copiar com a seleção. Clique repetido reinicia os 2 s; desmontar limpa o timer (`copyFeedback.ts`).
- O botão de copiar tem a largura do rótulo mais longo, para a fileira centrada não andar quando o rótulo muda; por isso fica um pouco mais largo que no desenho.

## Sobre (#157)

A página segue os artboards `SobreFinal` e `SobreM`, com a seção "Filosofia de engenharia" entre Stack e "Como penso e trabalho", como nos dois artboards. A foto continua no terceiro plano 2.5D, à direita do texto.

- A stack vem do modelo de conteúdo (`src/content/stack.ts`): 24 itens em 4 categorias e 3 níveis. O nível aparece como ponto (cheio, metade, vazio) em `--accent-text`, para ter contraste nos dois temas, e o nome acessível de cada item diz o nível e o destino.
- Não existe filtro por stack em /projetos. Até existir, `src/about/stackHref.ts` escolhe o destino: com um estudo de caso só, o caso; com vários projetos do mesmo tema, `/projetos?tema=<tema>`; com temas misturados (hoje AWS e CloudWatch), a lista inteira. Um teste garante que o destino mostra todos os projetos que usam o item. Um filtro `?stack=<id>` em /projetos deixaria o destino exato para todo item.
- O invariante "o destino cita o item" vale quando o destino é um caso: a faixa de fatos do caso lista a stack de `getProject(...).stack`, e `src/about/stackHref.test.tsx` renderiza a página do caso e confere o item. Para destino que é a lista, só passa a valer quando os cartões de /projetos (#158) lerem a mesma stack; o `it.todo` marca essa condição.

## Projetos em grade e lista (#158)

A página segue os artboards `ProjetosFinalGrade`, `ProjetosFinalLista` e `ProjetosListaM` e lê os projetos de `src/content` (`getProjects`).

- Filtros: Todos, Backend, IoT e Infra, como no desenho. Sai o chip "Open source"; `?tema=open-source` cai em Todos. O projeto open source aparece em Todos, com borda tracejada e link externo.
- Destaque da grade: o primeiro estudo de caso marcado com `featured` no filtro atual; sem nenhum marcado, o primeiro caso do filtro. Os demais viram cartões em 2 colunas.
- A figura do destaque tem 380 px de altura mínima reservada, o texto alternativo e a legenda vêm de `visual`, e o wireframe animado fica no quadrado de 44 px do canto superior direito.
- Abaixo de 768 px a vista é sempre lista e o botão de vista some: com `?vista=grade` a página entrega a grade e a lista compacta, e o CSS mostra só a lista no celular. O contador "N projetos" só aparece no celular, como no desenho.

## Journal (#127)

- Sem esqueleto de carregamento na listagem. O artboard `EstadosPagina` mostra um esqueleto para a lista de posts, mas `/journal` é dinâmica por causa da busca e dos filtros na URL; com `loading.tsx` o Next manda a lista escondida (`<div hidden>`) atrás do esqueleto e só a mostra depois do script, o que quebra o uso sem JavaScript. Como em Projetos, a lista vem pronta no HTML. Um teste barra `loading.tsx` em `src/app/[locale]/journal` e em `journal/[slug]`.
- `JOURNAL_SLUGS` é calculada pelo `next.config.mjs` (`journal.config.mjs`) quando o servidor sobe, e o proxy usa essa lista para saber quais posts existem. Post novo, ou rascunho publicado, exige reiniciar o `next dev`; no deploy o build recalcula sozinho.

## Página atual, busca e cena no celular (#181)

Decisões do Paulo sobre as pendências de design e acessibilidade registradas nas #164, #134 e #180.

- **Exceção do laranja.** `--accent-text` sobre `--elevated` no tema claro (`#C2410C` sobre `#E8E4DA`, 4,08:1) fica abaixo de 4,5:1 e é aceito como exceção conhecida. Nenhum texto pequeno usa o par, e `src/styles/accentOnElevated.test.ts` falha se algum passar a usar.
- **Página atual no menu mobile.** Além da cor `--text-2` e do `aria-current="page"`, o rótulo do link da página atual fica sublinhado, com espessura `--bw` e afastamento `--space-1`, como o "Contato →". A cor, a altura de 76 px e o número não mudam. O critério de aceite da issue pedia `font-weight: 700` no item atual, mas virou sublinhado: o rótulo e o número já são 700, e o negrito não mudaria nada na tela.
- **"Contato →" na página atual.** O botão laranja não mudava em `/contato`. Na navbar, `.site-cta[aria-current="page"]` sublinha o botão, com espessura `--bw` e afastamento `--space-1`; a seta e o texto são dois itens flex, então ficam em dois trechos sublinhados com o vão do `gap` entre eles, o que foi aceito. No menu mobile o "Contato →" também tem a classe `mobile-menu__link` e usa o sublinhado do rótulo do item acima, sem regra própria; assim o número fica sem sublinhado e o rótulo não recebe duas decorações. Cor, fundo, contraste (`--on-accent` sobre `--accent`), tamanho e alvo de toque continuam os mesmos.
- **Campo de busca no toque.** A caixa fica em 46 px de altura, como no artboard, com 42 px de área clicável no campo. O mínimo do WCAG 2.5.8 é 24 px.
- **Cena do hero no celular.** Abaixo de 768 px a cena sangra a tela como no `HomeM` (`margin-inline: calc(-1 * var(--page-margin))`): 390 px de largura em 390, em vez dos 358 px do contêiner. A seção do hero corta o que sobra (`overflow: hidden`), e de 768 px para cima nada muda.
- **Sombra dura do tema claro.** Não muda por enquanto: o Paulo decide olhando o site rodando, ao lado do artboard `HomeClaro`.

## Ajustes da revisão do Paulo (#184)

O Paulo subiu o site local e pediu os ajustes abaixo. Onde o pedido diverge do artboard, o pedido manda.

**Home**

- Sem scroll storytelling: o hero é estático como o `HomeFinal` e o item seguinte (a faixa de palavras) sobe para logo abaixo. Saíram `HeroStory`, `HeroScene`, `story.ts`, `hero-story.css`, a elevação da câmera pelo scroll (`withScroll`) e os testes deles.
- Faixa de palavras: cinco conjuntos e deslocamento de exatamente um conjunto (`-20%`) por volta de 40 s, sem vão em qualquer largura até 3840 px.
- Etiquetas das seções sem número e todas com o japonês ao lado (Trajetória 経歴, Projetos 作品, Posts 記事, Contato 連絡, hero 表紙). O artboard mostra números e japonês só em Contato. Usa-se 記事, e não 記録, porque o caractere 録 não está no recorte da fonte (`src/fonts/noto-sans-jp.txt`). As etiquetas dos títulos das páginas (Sobre, Projetos, Experiência, Conteúdo, Contato) também perderam o "NN —".
- Trajetória sem o "resultado em uma linha" (o campo `headline` segue em `src/content/roles.ts`, sem uso).
- Projeto em destaque: no hover e no foco o wireframe e a borda ficam laranja e o quadrado sobe 2 px (só transform e cor, desligado em movimento reduzido).
- Tema claro: "Campos" (a palavra vazada) passa a ser preenchida com `--bg` para cobrir a cena, que é escura nos dois temas. No escuro continua vazada como no artboard.

**Navegação e rodapé**

- Rodapé sem "Bilíngue · PT / EN", sem "Tema escuro · claro" e sem numeração em "Navegar". O artboard tinha os dois rótulos.
- Navbar: o item da página atual ganha uma linha laranja (`--bw`, `--accent`) colada embaixo, além da cor e do negrito. O artboard marca só com a cor. Contraste da barra de pelo menos 3:1 contra `--bg` nos dois temas.
- "Journal" em português vira "Conteúdo" em todo texto visível (menu, rodapé, título, metadados, feed, Home); a rota `/journal`, as chaves e o inglês ("Journal") não mudam.
- Animações desligadas (pausa do site ou sistema): a troca de página é instantânea, sem cortina nem o fade de 60 + 60 ms que existia.
- O menu mobile mantém os números 01 a 06 (não estava no pedido).

**Projetos, caso, Experiência e Conteúdo**

- Lista de Projetos: o hover não pinta mais a linha de laranja; a seta redonda "Ver" fica laranja (como o cursor "Ver" do grid) e a linha ganha fundo `--elevated`. No foco por teclado a seta também fica laranja.
- Caso: índice lateral sem números (os números dos títulos das seções ficam). "Anterior" e "Próximo" são botões de contorno quadrado no desktop.
- Grade de Projetos: o destaque usa duas colunas iguais com o mesmo gap da grade, e o texto começa na mesma distância do texto dos cartões de baixo. Saiu o 1,2fr/1fr do artboard.
- Experiência: o "+/–" do cabeçalho fica laranja no hover e no foco. Com o cargo aberto, clicar no corpo fecha o cargo, exceto sobre links, botões, campos, mídia ou com texto selecionado (`src/experience/bodyClick.ts`). O botão do cabeçalho segue como o controle acessível; o corpo não ganha papel nem tabindex.
- Botão do currículo (Experiência) e "Escrever" do fim de Projetos usam o `MagneticButton` da Home (o efeito de atração). O caso não tem botão "escrever".
- Conteúdo em grade: os cartões com capa ganham o quadrado de 44 px com o wireframe no canto da imagem, como os de Projetos.
- Artigo e vídeo: assunto e data, depois autor e depois o tempo, empilhados à esquerda. O vídeo mostra os minutos de leitura, não a duração real (não há campo de duração).

## Detalhes do Sobre, artigo, RSS e Início (#186)

- Sobre, stack: a contagem "N itens · N categorias" saiu; a legenda dos níveis subiu para o cabeçalho, à direita do título, e quebra para baixo dele quando não cabe. Embaixo fica só a frase de que cada item leva aos projetos, no desktop.
- Sobre: os cabeçalhos de "O que eu faço", "Filosofia de engenharia" e "Como penso e trabalho" ficam só com o título (saíram "5 áreas", "Quatro regras" e "4 princípios").
- Artigo e vídeo: o tempo de leitura fica na linha do autor, à direita dele, sem "·"; se não couber, quebra para a linha de baixo, à esquerda. Substitui o empilhamento da #184.
- Conteúdo: o RSS fica com fundo `--accent` e texto `--on-accent` no hover e no foco por teclado. "Newsletter · em breve" não muda.
- Navbar: item "Início" (PT) / "Home" (EN) antes de "Sobre", com `aria-current` e a linha laranja na Home. A logo continua levando à Home, mas sem `aria-current`, para a barra não repetir a marca de página atual do "Início". O menu mobile passa a dizer "Início" em português no item 01; a numeração 01 a 06 continua.

## Telas de erro (#241)

`src/app/[locale]/error.tsx` pega erro de página dentro do layout: cabeçalho, rodapé e provider seguem de pé, e o texto vem de `useTranslations('Error')`. Erro no próprio layout (cabeçalho, cursor, cortina) só o `src/app/global-error.tsx` pega, porque ele substitui o layout. Nesta versão do Next o botão de tentar de novo chama `retry`, não `reset`.

O `global-error` não tem provider nem lê o cabeçalho `x-site-locale`. Mostra os dois idiomas, cada bloco com o `lang` certo. O `html` começa em `en` (idioma padrão do roteamento) e passa ao prefixo `/pt` ou `/en` da URL depois de montar; o idioma do navegador não entra. Os textos continuam em `src/messages/{pt,en}/Error.json`, importados direto, então não há exceção à regra de textos.

Visual: estrutura da 404 sem o numeral e sem Rubik Glitch, só com tokens. O design (`EstadosPagina`) não tem artboard de erro; se vier um, ele manda. Sem captura de erro de JS por enquanto, como em `docs/observabilidade.md`. A tela é `src/layout/ErrorScreen.tsx`, que não exibe `error.message` nem `digest`.

## Favicon e manifest (#132)

- Ícone conforme o artboard Favicon: o sol do rodapé (`--accent` do tema escuro) com a faixa em `--bg`, sobre um quadrado `--bg` do tema escuro, com o sol ocupando 72% do lado. Troca o laranja fixo `#ff4d00` e o fundo transparente da #89; o ícone não acompanha o tema claro.
- Arquivos: `favicon.ico` (16, 32 e 48), `icon.svg`, `apple-icon.png` (180, opaco; o iOS arredonda os cantos) na raiz de `src/app`, e `public/icon-192.png` e `public/icon-512.png` para instalação. Todos saem de `npm run icones` (`scripts/gerar-icones.mjs`), que lê as cores de `tokens.css`.
- Os mesmos PNG de 192 e 512 entram no manifest também como `maskable`, em entradas separadas das `any`: o fundo vai de borda a borda e o sol tem raio de 33,6% do lado, dentro da zona segura de 40%, então nenhum recorte do sistema corta o sol.
- Manifest em `src/app/manifest.ts` (servido em `/manifest.webmanifest` e ligado pelo Next no `<head>`); saíram o `public/manifest.json` do site antigo e o `manifest:` do layout. Nome "Paulo Campos", descrição igual à frase do Open Graph em PT, sem idioma, screenshots nem categorias.
- `theme_color` e `background_color` são o `--bg` do tema escuro, lidos de `tokens.css` por `src/seo/brand.ts`. Só valem no app instalado (barra do app e tela de abertura), que fica sempre escuro, mesmo com o tema claro escolhido. Numa aba comum o navegador lê `<meta name="theme-color">`, que o layout não tem; uma meta por tema é outra issue.
- O JSON-LD de pessoa ainda cita `/imgs/profile-pic-lg.jpeg`, foto do site antigo que a #74 mantém por esse uso. O teste de arquivos citados confere que ela existe, mas não a trata como do site antigo; trocar ou manter a foto é decisão do Paulo.

## Remoção do site antigo (#74)

- Saíram as seções `AboutSection`, `SkillsSection` e `ContactSection`, o `contactButtons.ts`, a lista `skills.ts`, os ícones de `public/icons/` (e a regra de cache dela), `profile-pic-sm.jpeg`, `grid-footer.svg` e o namespace de mensagens `InfoText` inteiro, nos dois idiomas: nenhum componente o lia, e o `NextIntlClientProvider` mandava as descrições longas dos projetos antigos no payload de toda página.
- Saíram as dependências `tailwindcss`, `postcss`, `autoprefixer` e `framer-motion`, junto com `tailwind.config.ts`, `postcss.config.js` e as diretivas `@tailwind` do `globals.css`. Sem config própria do PostCSS, o Turbopack (padrão do `next dev` e do `next build` no Next 16) passa o CSS só pelo Lightning CSS, que aplica os prefixos de vendor conforme o browserslist; com `--webpack`, o Next usa o PostCSS padrão dele, que já traz o autoprefixer (o `postcss` vem como dependência do próprio `next`). Antes, a config própria fazia o Turbopack rodar Tailwind e autoprefixer pelo PostCSS antes do Lightning CSS.
- O reset passa a ser `src/styles/reset.css`, importado no `layout.tsx` logo antes do `globals.css`, no ponto exato da cascata em que o `@tailwind base` entrava: depois de `tokens.css`, `layout.css` e das outras folhas globais, antes das folhas dos componentes.
- O reset é uma cópia do preflight do Tailwind 3.4.17 (`node_modules/tailwindcss/src/css/preflight.css`), com cada `theme()` trocado pelo valor padrão e sem os comentários. É cópia, e não um reset novo, para o site ficar idêntico ao de antes; simplificar o reset fica para depois, comparando capturas.
- Os blocos de variáveis `--tw-*` e as utilidades `.inline` e `.filter` que o Tailwind gerava não foram copiados: nenhum CSS lê `--tw-*` e nenhum elemento usa essas duas classes.
- Dependabot (`.github/dependabot.yml`): npm semanal, com minor e patch num grupo só, exceto `three`, `@types/three` e `@react-three/*`, que saem em PRs próprios; versão maior de `next`, `react`, `react-dom`, `@types/react` e `@types/react-dom` fica de fora. Actions mensal. Tudo contra a `dev`, com prefixo `chore(deps)` no npm e `ci(deps)` nas actions.
- Os PRs de segurança do Dependabot não seguem `target-branch` nem o prefixo: abrem contra a branch padrão, a `main`. Proposta, a confirmar pelo Paulo: aceitar o PR de segurança direto na `main` e depois trazer a `main` para a `dev`.
