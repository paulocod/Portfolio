# Redesign: decisões e mapa de tokens

Resultado da #115. Fonte do desenho: artifact privado "Portfólio, decisões finais" (página "Mapa de tokens"). Este documento fixa o que vale no código quando o desenho e o código divergem. Valores hexadecimais do desenho foram lidos do mapa em 2026-12-01.

## Decisões

| Tema                                   | Decisão                                                                                                                                                                                  | Motivo                                                                                                                             |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Tema claro: cor de destaque            | Vale o código: `--accent` `#FF4D00` no preenchimento, `--accent-text` `#B52F00` no texto laranja, `--on-accent` `#080909` sobre o laranja.                                               | Preserva o laranja da marca e a família de contrastes já testada. O desenho (`#C2410C` com texto branco) fica descartado no claro. |
| Tema claro: `--surface` e `--elevated` | Vale o código: `--surface` mais escuro que o fundo, `--elevated` mais claro.                                                                                                             | Mantém o papel de cada token e os testes de contraste. Só os valores acompanham a paleta nova.                                     |
| Rota do Blog                           | `/journal`, com a aba chamada Journal. Posts em `/journal/<slug>`, qualquer tipo (artigo, vídeo, lab). `/lab` e `/escrita` redirecionam de forma permanente para `/journal`, em pt e en. | Decisão do Paulo. O rótulo "Blog" do desenho passa a "Journal". O plano antigo dizia `/escrita`.                                   |
| Menu no topo                           | Em todas as páginas.                                                                                                                                                                     | É onde ficam tema, idioma e a pausa das animações.                                                                                 |
| Escala tipográfica                     | O desenho é a referência. O letter-spacing continua por nível, como no código.                                                                                                           | Títulos de página maiores, como no quadro, sem perder a hierarquia por nível.                                                      |
| Espaçamento                            | Todo valor do desenho se encaixa na escala `--space-1..10`. Nenhum token novo de espaço.                                                                                                 | Só 35% dos valores do desenho já estava na escala. Empate vai para o valor maior.                                                  |
| Tablet e laptop (768 e 1024)           | Regras abaixo aprovadas.                                                                                                                                                                 | Sem quadro desenhado; viram critério da #133.                                                                                      |

Efeito nas issues já criadas: onde elas dizem `/blog` (por exemplo #71, #72, #113, #127 e #128) o texto precisa passar para `/journal`. A edição no GitHub só sai com o "pode" do Paulo.

## Reversão da paleta Conforto B no tema escuro (#150)

Decisão do Paulo em 2026-12-01: as páginas implementadas destoavam do artifact de design; vale o que está nos artboards (Header, Footer, Home, HomeM, Sobre, MenuM), inclusive fundo e cores do tema escuro. A paleta Conforto B (#115/#116) fica revertida onde divergia. Nenhum valor de token do tema claro muda, mas o claro muda na tela em dois pontos, descritos abaixo da tabela.

| Token (escuro)              | Antes (Conforto B)                      | Depois (artboard)             | Uso no artboard                                                                                                                                                                        |
| --------------------------- | --------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--bg`                      | `#14171A`                               | `#080909`                     | Fundo de todas as telas.                                                                                                                                                               |
| `--surface`                 | `#1C2024`                               | `#181B1D`                     | Face esquerda da plataforma da cena.                                                                                                                                                   |
| `--elevated`                | `#252A2F`                               | `#202326`                     | Topo da plataforma e plano de trás da foto do Sobre.                                                                                                                                   |
| `--text`                    | `#DCD9D2`                               | `#F0EEE9`                     | Texto, contorno de título e sombra do botão principal.                                                                                                                                 |
| `--text-2`                  | `#A3AAAF`                               | `#9BA1A6`                     | Texto de apoio, rótulos e menu inativo.                                                                                                                                                |
| `--divider`                 | `#3B4248`                               | `#4B5156`                     | Linha fina de 1px, pontilhado do fundo.                                                                                                                                                |
| `--rule` (novo)             | (não havia)                             | `#F0EEE9`                     | Linha estrutural de 2px: header, faixas de seção, faixa de palavras, rodapé, menu do celular.                                                                                          |
| `--accent`, `--accent-text` | `#FF5A1A`                               | `#FF4D00`                     | Laranja da marca, em fundo e em texto (5,99:1 sobre `--bg`).                                                                                                                           |
| `--on-accent`               | `#14100C`                               | `#080909`                     | Texto e contorno sobre o laranja.                                                                                                                                                      |
| `--success`                 | `#5FCB91`                               | `#4CC38A`                     | Selo "Aberto a conversas".                                                                                                                                                             |
| `--iso-*`                   | tons de `#14171A`, `#FF5A1A`, `#DCD9D2` | valores da cena dos artboards | Plataforma `#202326`/`#181B1D`/`#121415`, torre `#4B5156`/`#353A3E`/`#2A2E31`, laranja `#FF4D00`/`#D63F00`/`#A83000`, off-white `#F0EEE9`/`#CFCCC5`/`#A9A69F`, traço e tela `#080909`. |

Ficam como estavam: `--shadow` (`#0C0E10`, alimenta `--shadow-1/2/3` do botão de menu, do voltar ao topo e do cartão de projeto, que no artboard não têm essa sombra; a sombra neutra do botão secundário usa `--divider`, `#4B5156`), `--border` (`#6B7379`, só borda de controle; os controles do artboard têm borda `#F0EEE9`, mas com `--border` igual a `--text` o hover de chip, vista e busca, que passa a borda para `--text`, deixaria de aparecer), `--focus` (`#6F93FF`, azul, o mesmo do artboard), `--secondary`, `--secondary-text`, `--on-secondary`, `--accent-hover`, `--warning` e `--error`. O que muda no tema claro:

- Linhas: `--rule` no claro é `#1C1F22`, o mesmo `--text` do claro, que já era a cor das linhas de seção. Cinco bordas de 2px que usavam `--border` (`#6F777D`) passam a `--rule`: `.site-header` (borda de baixo), `.site-footer__rule` (as duas linhas), `.mobile-menu__bar` (baixo), `.mobile-menu__cta` (baixo) e `.mobile-menu__footer` (cima).
- Botões: o principal passa a ter contorno `--on-accent` (`#080909`) no lugar de `--accent` e sombra dura de 4px em `--text` (`#1C1F22`); o secundário passa a ter borda `--text` (`#1C1F22`) no lugar de `--border` e sombra dura de 4px em `--divider` (`#CDC8BC`).

Contraste conferido em `colorTokens.test.ts`: `--text` 17,19:1, `--text-2` 7,64:1, `--accent-text` 5,99:1 e `--focus` 6,92:1 sobre `--bg`; sobre `--elevated` o pior caso de texto é `--accent-text` com 4,75:1; `--border` fica em 3,27:1 sobre `--elevated` e `--rule` acima de 3:1 nos três fundos dos dois temas.

Também da #150: botões com sombra dura deslocada de 4px (`docs/componentes-base.md`). O artboard da Home no desktop usa 5px nos botões do hero e 6px no "Escrever" do bloco de contato (4px no header e no HomeM); a issue fixou 4px para todos e `--fs-display-xl` de 84 a 196 px, os tamanhos do título do hero em HomeM e Home (antes 72 a 170 px, do mapa de tokens).

## Cores

Escuro: valores do desenho. Claro: neutros do desenho, destaque e papéis do código. A coluna Escuro abaixo é a da #116; os valores atuais estão na seção acima (#150).

| Token do código                          | Escuro                                                              | Claro     | Observação                                                                                                                                                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--bg`                                   | `#14171A`                                                           | `#F3F0E9` |                                                                                                                                                                                                            |
| `--surface`                              | `#1C2024`                                                           | `#E8E4DA` | Claro com o papel do código (mais escuro que o fundo). O desenho tinha `#FBFAF6`.                                                                                                                          |
| `--elevated`                             | `#252A2F`                                                           | `#FBFAF6` | Claro com o papel do código (mais claro que o fundo). O desenho tinha `#E8E4DA`.                                                                                                                           |
| `--text`                                 | `#DCD9D2`                                                           | `#1C1F22` |                                                                                                                                                                                                            |
| `--text-2`                               | `#A3AAAF`                                                           | `#4A5157` |                                                                                                                                                                                                            |
| `--divider` (hoje `--border`/linha)      | `#3B4248`                                                           | `#CDC8BC` | Linha decorativa de cartão e divisória.                                                                                                                                                                    |
| `--border` (controle)                    | `#6B7379`                                                           | `#6F777D` | Muda de papel: de borda branca de 2px para borda cinza de controle (medido: 3,73:1 no escuro e 4,00:1 no claro sobre `--bg`). Aplicada no escuro e no claro conforme o desenho; não foi pergunta separada. |
| `--accent`                               | `#FF5A1A`                                                           | `#FF4D00` |                                                                                                                                                                                                            |
| `--accent-text`                          | `#FF5A1A`                                                           | `#B52F00` |                                                                                                                                                                                                            |
| `--on-accent`                            | `#14100C`                                                           | `#080909` |                                                                                                                                                                                                            |
| `--success`                              | `#5FCB91`                                                           | `#1B7346` |                                                                                                                                                                                                            |
| `--focus`                                | `#6F93FF`                                                           | `#1D4ED8` |                                                                                                                                                                                                            |
| `--shadow` (novo)                        | `#0C0E10`                                                           | `#B9B3A6` | Cor neutra da sombra dura.                                                                                                                                                                                 |
| `--accent-glow`, `--accent-clear` (novo) | `color-mix(in srgb, var(--accent) 55%, transparent)`, `transparent` | igual     | Só para o pulso do ponto da linha do tempo. Deriva do `--accent` de cada tema.                                                                                                                             |

As sombras `--shadow-1`, `--shadow-2` e `--shadow-3` passam a usar `--shadow` (neutra) em vez do laranja, nas medidas 3, 6 e 10px. `--accent-hover`, `--secondary`, `--secondary-text`, `--on-secondary`, `--warning` e `--error` ficam, sem uso, para estados futuros.

Contraste conferido na #116 (`colorTokens.test.ts`): texto sobre `--bg`, `--surface` e `--elevated` fica acima de 4,5:1 nos dois temas; `--border` e `--focus` acima de 3:1. `--success` do claro foi escurecido de `#1E7B4C` para `#1B7346`, porque o do desenho dava 4,14:1 sobre `--surface`. O par `--focus` sobre `--text` saiu: só fazia sentido com a borda branca. `--focus` do escuro é `#6F93FF`, o do desenho.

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

## Tablet e laptop

- Até 1024 px o menu vira o menu cheio do celular.
- Grades de 3 colunas passam a 2 em 1024 e a 1 em 768.
- Rodapé de 4 colunas passa a 2 e depois a 1.
- Trajetória de 4 paradas passa a 2 colunas.
- Sobre e Experiência: coluna única abaixo de 1024.

## Testes que acompanham

Devem precisar de ajuste na #116 (hipótese pelo nome, não lidos): `colorTokens.test.ts`, `contrast.test.ts`, `isoTokens.test.ts`, `scaleTokens.test.ts`, `typographyTokens.test.ts` e `noLiterals.test.ts`. A auditoria de `docs/acessibilidade-wcag-2-2-aa.md` é refeita com as cores novas.

## Contato sem formulário (#129)

O artboard de Contato (Contato e ContatoM) tem um formulário "Escreva aqui" com nome, e-mail, assunto, mensagem e "Enviar". O site não tem backend de envio, então a #129 não pede formulário. No lugar dele fica uma ficha de contato com o mesmo cartão do desenho (borda de 2 px em `--rule` e sombra dura laranja de 10 px no desktop e 6 px no celular): o título "Escreva aqui", o e-mail em destaque como link `mailto:`, o botão "Copiar e-mail" e o prazo de resposta. O fundo do cartão é `--surface`; o `#121415` do desenho só existe em `--iso-platform-right`, que é da cena.

- As linhas de canais saem de `src/contact/channels.ts`; canal sem endereço não vira linha (`withData`). Os placeholders do desenho (`[seu@email]`, `[rede]: @[usuário]`) não entram.
- "Copiar e-mail" é o único componente de cliente da página (`CopyEmail.tsx`). Sem JavaScript ele não aparece: `.contact-copy` só ganha `display: block` com a classe `js` que o script de boot põe no `html` antes da pintura, então não há salto de layout. O e-mail continua legível e clicável pelo `mailto:`.
- Depois do clique, o botão mostra "Copiado ✓" por 2 s e um `<output aria-live="polite">` escondido anuncia "E-mail copiado.". Se a Clipboard API falhar ou não existir, o e-mail fica selecionado na ficha, o botão mostra "E-mail selecionado" e a região anuncia que dá para copiar com a seleção. Clique repetido reinicia os 2 s; desmontar limpa o timer (`copyFeedback.ts`).
- O rótulo "Ficha de contato" só aparece no desktop, como no desenho.
