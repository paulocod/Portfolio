# Performance: medição de LCP, INP e CLS

Issue #70. Procedimento para medir as três métricas por página em build de produção e a linha de base de 2026-11-30.

## Como medir

1. Gerar e subir o build de produção, com o endereço do site apontando para a porta usada: `NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build && npm run start`.
2. Ter o Node 22.18 ou mais novo (o script importa `.ts` do projeto direto) e o Chromium do Playwright: `npx playwright install chromium` (uma vez).
3. Rodar `npm run medir:vitals`. Opções, depois de `--`:
   - `--base http://localhost:3000`: endereço do site (padrão).
   - `--runs 5`: rodadas por página e perfil (padrão 5); o resultado é a mediana.
   - `--pages /pt,/pt/sobre`: lista de caminhos (padrão: as 9 páginas da linha de base).
   - `--profile mobile` ou `--profile desktop`: um perfil só (padrão: os dois).
   - `--paused`: liga o botão de parar as animações (`pc-motion=reduced`) antes de carregar.
   - `--no-throttle`: sem limite de rede e de CPU.
   - `--json arquivo.json`: grava as rodadas brutas, com os deslocamentos de layout e os elementos que os causaram.

A saída é uma tabela em markdown, com a classificação "bom", "melhorar" ou "ruim" pelos limites públicos do Web Vitals (LCP 2,5 s e 4 s; INP 200 ms e 500 ms; CLS 0,1 e 0,25). Sem meta numérica própria nesta fase.

### O que cada rodada faz

- Navegador novo e sem cache a cada rodada.
- Perfil **mobile**: 390x844, escala 2, toque, CPU 4x mais lenta, rede de 1,6 Mbps com 150 ms de latência.
- Perfil **desktop**: 1350x940, rede de 10 Mbps com 40 ms de latência, CPU sem limite.
- Abre a página, espera o carregamento e mais 3 s. O **LCP** é lido nesse ponto, antes de qualquer interação. O **FCP** vem do evento de pintura.
- Depois interage: no mobile abre o menu, aciona tema e animações e fecha com Esc; no desktop aciona tema e animações duas vezes cada; nos dois, 3 Tab. O **INP** vem dessas interações: a mais lenta, ou a de posição `n/50` com 50 ou mais.
- O **CLS** soma os deslocamentos de layout sem entrada recente, na pior janela de sessão (lacuna de 1 s, teto de 5 s).
- As contas estão em `src/perf/vitals.ts`, com testes. Elas ficam em `src/perf/` e não em `scripts/` de propósito: o Vitest só roda `src/**/*.test.*`, e o `tsc` e o Biome já cobrem `src/`; mover para `scripts/` exigiria ampliar o `include` do Vitest e o `tsconfig` só para trocar de lugar dois arquivos (decisão de 2026-12-03, #237).

### Limites do método

- É medição de laboratório em servidor local (`next start`): sem CDN e sem a compressão e o cache da Vercel. Serve para comparar antes e depois, não como número de campo. O de campo vem do Speed Insights.
- O Chromium roda sem GPU, com WebGL por software. O tempo da cena 3D e o INP perto dela não valem como os de um aparelho real.
- O INP só cobre as interações do roteiro acima. É uma aproximação do web-vitals: o descarte da pior interação a cada 50 usa só as interações com evento de 16 ms ou mais, e não o total.
- Um passo do roteiro que não encontra o botão (classe renomeada, por exemplo) é avisado no erro padrão e gravado no JSON; uma rodada que falha é registrada e fica fora da mediana, e o comando termina com erro.
- O LCP saiu igual ao FCP em todas as páginas: o primeiro texto pintado já é o maior elemento. Por isso a tabela traz as duas colunas.

## Linha de base

Data: 2026-11-30. Build de produção da `dev` no commit `2e01cd2`, servidor local, Intel Core i5-1334U, Chromium 159.0.8154.6 (revisão 1255 do Playwright 1.65.1), 5 rodadas por página, mediana.

| Página                              | Perfil  | Rodadas | FCP     | LCP           | CLS          | INP          |
| ----------------------------------- | ------- | ------- | ------- | ------------- | ------------ | ------------ |
| /pt                                 | mobile  | 5       | 636 ms  | 636 ms (bom)  | 0,0009 (bom) | 56 ms (bom)  |
| /pt/sobre                           | mobile  | 5       | 612 ms  | 612 ms (bom)  | 0,0032 (bom) | 48 ms (bom)  |
| /pt/projetos                        | mobile  | 5       | 628 ms  | 628 ms (bom)  | 0,0005 (bom) | 112 ms (bom) |
| /pt/projetos/plataforma-de-servicos | mobile  | 5       | 660 ms  | 660 ms (bom)  | 0,0005 (bom) | 64 ms (bom)  |
| /pt/experiencia                     | mobile  | 5       | 612 ms  | 612 ms (bom)  | 0,0003 (bom) | 48 ms (bom)  |
| /pt/lab                             | mobile  | 5       | 628 ms  | 628 ms (bom)  | 0,0006 (bom) | 48 ms (bom)  |
| /pt/contato                         | mobile  | 5       | 620 ms  | 620 ms (bom)  | 0,0558 (bom) | 48 ms (bom)  |
| /pt/nao-existe                      | mobile  | 5       | 1840 ms | 1840 ms (bom) | 0,0016 (bom) | 72 ms (bom)  |
| /en                                 | mobile  | 5       | 636 ms  | 636 ms (bom)  | 0,0009 (bom) | 48 ms (bom)  |
| /pt                                 | desktop | 5       | 200 ms  | 200 ms (bom)  | 0,0027 (bom) | 40 ms (bom)  |
| /pt/sobre                           | desktop | 5       | 172 ms  | 172 ms (bom)  | 0,0020 (bom) | 24 ms (bom)  |
| /pt/projetos                        | desktop | 5       | 180 ms  | 180 ms (bom)  | 0,0017 (bom) | 32 ms (bom)  |
| /pt/projetos/plataforma-de-servicos | desktop | 5       | 180 ms  | 180 ms (bom)  | 0,0012 (bom) | 24 ms (bom)  |
| /pt/experiencia                     | desktop | 5       | 180 ms  | 180 ms (bom)  | 0,0014 (bom) | 24 ms (bom)  |
| /pt/lab                             | desktop | 5       | 176 ms  | 176 ms (bom)  | 0,0033 (bom) | 24 ms (bom)  |
| /pt/contato                         | desktop | 5       | 176 ms  | 176 ms (bom)  | 0,0007 (bom) | 24 ms (bom)  |
| /pt/nao-existe                      | desktop | 5       | 400 ms  | 400 ms (bom)  | 0,0044 (bom) | 32 ms (bom)  |
| /en                                 | desktop | 5       | 212 ms  | 212 ms (bom)  | 0,0026 (bom) | 56 ms (bom)  |

Tudo na faixa "bom". O CLS é idêntico nas 5 rodadas de cada página. Em `/pt` a primeira rodada saiu mais lenta que as outras quatro (mobile 824 ms contra 628 a 644 ms; desktop 236 ms contra 188 a 204 ms); a mediana a descarta. Causa provável: aquecimento do servidor, hipótese não testada.

Dados brutos, versionados em `docs/perf/`: `2026-11-30-linha-de-base.json` (a tabela acima, com as 5 rodadas de cada página), `2026-11-30-contato-mobile.json` e `2026-11-30-home-desktop-animacoes-paradas.json` (uma rodada cada, com os deslocamentos de layout e os elementos que os causaram).

## O que a linha de base mostrou

1. **CLS de `/pt/contato` no mobile: 0,0558, de 17 a 186 vezes o das outras páginas no mobile (0,0003 a 0,0032).** Um deslocamento de 0,0557 aos 2,5 s, nos canais de contato, no texto de abertura e no rodapé (`docs/perf/2026-11-30-contato-mobile.json`). Numa medição avulsa, não versionada, as fontes (JetBrains Mono, Space Mono, Space Grotesk e Inter) terminaram de carregar aos 1,9 s. Hipótese: troca da fonte de reserva pela fonte final. Confirmada e corrigida na #67: a causa é a troca da Space Grotesk dos títulos (seção "Fontes e imagens", abaixo).
2. **CLS de `/pt` no desktop com as animações paradas: de 0,0469 a 0,0506, contra 0,0027 com animações.** Era o item que a #107 deixou para esta issue. Um deslocamento aos 383 ms, no contorno do título do hero, na faixa de palavras, no menu e no botão magnético (`docs/perf/2026-11-30-home-desktop-animacoes-paradas.json`); os valores de 0,0469 a 0,0506 vêm de 3 rodadas, e o arquivo versionado tem uma. Hipótese: o servidor sempre responde com o movimento completo e, ao hidratar, o cliente descobre a escolha guardada e troca a estrutura desses componentes (título dividido em linhas, botão magnético), o que muda a altura. Vale também para quem tem `prefers-reduced-motion`, por dedução do código: o script não emula essa preferência e isso não foi medido. Para validar: renderizar os componentes com a mesma geometria nos dois estados e conferir que o CLS volta a cerca de 0,003. Issue #111.
3. **FCP da 404 no mobile: 1840 ms, contra 610 a 660 ms nas outras páginas** (no desktop, 400 ms contra 170 a 210 ms). Consistente com a #66: o conteúdo da 404 chega por streaming e só aparece depois do JavaScript. Resolvido na #112: com a 404 renderizada no servidor a mediana caiu para 548 ms no mobile e 160 ms no desktop (`docs/404-global.md`).
4. **INP de `/pt/projetos` no mobile: 112 ms**, o maior da tabela, ainda abaixo de 200 ms. Causa não investigada.

## Fontes e imagens (#67)

Medido em 2026-11-30, no build de produção, com os mesmos perfis e as mesmas 9 páginas da linha de base (5 rodadas, mediana). Os dados brutos das três configurações comparadas estão em `docs/perf/2026-11-30-fontes-*.json`.

### O que mudou

- A JetBrains Mono, herdada do site antigo, saiu. Era a única fonte pré-carregada (40 KB em toda página) e só servia ao texto oculto "(abre em nova aba)", que herdava a fonte do `<html>`. O corpo agora usa a Inter, definida em `body` no `layout.css`.
- Só a Space Grotesk, a fonte dos títulos, é pré-carregada. Space Mono e Inter ficam com `preload: false`.
- Só os pesos usados: Space Grotesk 500 e 700 (o 400 nunca carregou), Space Mono 400 e 700, Inter 400 e 600 (o 500 nunca carregou; o 600 é o negrito do navegador na página de caso).
- Todas com subset `latin` e `display: swap`.

### Inspeção da rede, `/pt` no mobile

Medida com um script avulso do Playwright, não versionado, que lista as respostas de fonte e as faces de `document.fonts` com status "loaded" em cada página. No navegador, a aba Rede filtrada por "Font" e `[...document.fonts].filter(f => f.status === 'loaded')` dão o mesmo resultado.

|                       | Antes                        | Depois                      |
| --------------------- | ---------------------------- | --------------------------- |
| Arquivos de fonte     | 5                            | 4                           |
| Bytes de fonte        | 130 248                      | 89 768 (−31%)               |
| Fontes pré-carregadas | 1 (JetBrains Mono, 40 480 B) | 1 (Space Grotesk, 22 320 B) |
| 404: bytes de fonte   | 203 240                      | 162 760                     |

Faces que cada página carrega de fato: Inter 400 (todas; 600 só na página de caso), Space Grotesk 700 (todas) e 500 (home, contato, en), Space Mono 400 e 700 (todas), Rubik Glitch (só a 404). A conferência foi por `document.fonts` e pelas respostas de rede no Chromium; no navegador, a aba Rede filtrada por "Font" mostra o mesmo.

### Quatro configurações comparadas

| Configuração                                      | FCP mediano, mobile | FCP mediano, desktop | CLS de `/pt/contato`, mobile | Maior CLS nas outras páginas (sem a 404) |
| ------------------------------------------------- | ------------------- | -------------------- | ---------------------------- | ---------------------------------------- |
| Linha de base (só a JetBrains Mono pré-carregada) | 628 ms              | 180 ms               | 0,0558                       | 0,0033                                   |
| Nenhuma fonte pré-carregada                       | 508 ms              | 160 ms               | 0,0558                       | 0,0044                                   |
| **Só a Space Grotesk pré-carregada (escolhida)**  | **576 ms**          | **164 ms**           | **0,0000**                   | **0,0023**                               |
| As três pré-carregadas                            | 748 ms              | 236 ms               | 0,0000                       | 0,0000                                   |

A escolhida zera o CLS do `/pt/contato` e deixa o FCP 8% abaixo da linha de base no mobile. Pré-carregar as três zerava o CLS do mesmo jeito, mas custava 19% de FCP sobre a linha de base e 30% sobre a escolhida. Sem nenhuma pré-carregada o FCP é o menor, mas o salto de 0,0558 continua: a causa era a troca da Space Grotesk dos títulos, e não a falta de pré-carregamento das outras. O CLS da 404 não muda (0,0016 no mobile, 0,0044 no desktop). Os dois são "bom" em todas as páginas; a escolha mede o custo de cada opção.

### Imagens e SVGs

- As páginas novas não renderizam nenhuma imagem: nem `next/image` nem `<img>`. Não há `sizes`, `priority`, AVIF ou WebP a configurar.
- A #74 removeu os arquivos do site antigo em `public/`: `icons/` (21 SVGs, 592 KB), `profile-pic-sm.jpeg` e `grid-footer.svg`, junto com a regra de cache de `/icons`. `profile-pic-lg.jpeg` fica, porque o JSON-LD da pessoa (`src/seo/jsonLd.tsx`) usa a foto.
- `imgs/grid-home.svg` saiu na #74: os metadados de compartilhamento usam as imagens geradas de Open Graph (#176) e o `manifest.json` do site antigo saiu na #132.
- SVGs em uso: `src/app/icon.svg` (ícone da aba) já é mínimo, com o quadrado de fundo, um círculo e um retângulo. Os 11 arquivos novos com SVG usam desenhos inline pequenos, com `aria-hidden`. Nada para otimizar sem trocar o desenho.
- A Rubik Glitch da 404 pesa 73 KB (72 992 B) para renderizar só o numeral "404". Não foi alterada aqui.

## Noto Sans JP (#143)

Os rótulos em japonês (`<span lang="ja">`) usam a Noto Sans JP num subset local, carregado por `next/font/local` em `src/app/[locale]/layout.tsx`. O `next/font/google` foi descartado: mediu 189 KB de CSS (66 KB gzip) bloqueando a renderização em todas as páginas.

### O que fica no repositório

- `src/fonts/NotoSansJP-subset.woff2`: o subset, um arquivo variável com o eixo de peso cortado em 400 a 700 (o peso 400 nos eyebrows, o 700 no 作品集 do rodapé e do menu).
- `src/fonts/noto-sans-jp.txt`: os caracteres do subset, tirados de `src/` e `content/` (artigos em MDX). Um artigo com japonês fora da lista reprova o `npm test` até o subset ser regerado.
- `src/fonts/NotoSansJP-OFL.txt`: a licença da fonte (SIL Open Font License 1.1).
- `scripts/subset-fonte-jp.mjs`: gera os dois primeiros a partir do código e da fonte original.
- `src/fonts/notoSansJp.ts`: a busca dos caracteres japoneses (Han, hiragana, katakana e pontuação japonesa) em `src` e `content`, fora dos testes, em `.ts`, `.tsx`, `.json`, `.css`, `.md` e `.mdx`. Inclui as mensagens de `src/messages` e os artigos. Japonês escrito como escape (`\u732B`, `&#x732B;`) é recusado de propósito, em código e em artigo: o caractere precisa aparecer literal para entrar no subset.

### Regenerar

Quando um rótulo em japonês muda, o teste `src/fonts/notoSansJp.test.ts` falha. Para atualizar:

1. Baixar a fonte variável original, fora do repositório: `https://raw.githubusercontent.com/google/fonts/main/ofl/notosansjp/NotoSansJP%5Bwght%5D.ttf` (versão 2.004, 9,6 MB; sha256 `c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f` em 2026-12-01).
2. Ter o fontTools com Brotli num ambiente Python separado: `python3 -m venv <pasta>/venv && <pasta>/venv/bin/pip install fonttools brotli` (usado: fonttools 4.69.1, brotli 1.2.1).
3. Rodar `PATH=<pasta>/venv/bin:$PATH npm run fonte:jp -- --fonte <caminho do .ttf>`.
4. Rodar `npm test` e commitar o `.woff2` e o `.txt` junto com o rótulo novo.

O script corta o eixo de peso (`fonttools varLib.instancer`, `wght=400:700`) e gera o woff2 com `pyftsubset` numa pasta temporária, mantendo na tabela `name` o aviso de licença. Só depois que os dois comandos terminam sem erro ele grava o woff2 e a lista de caracteres em `src/fonts/`; se o fontTools falhar, nenhum dos dois muda. Com `SOURCE_DATE_EPOCH=0` fixo no script, a mesma fonte e o mesmo código dão o mesmo arquivo, byte a byte.

### O que o teste garante

`src/fonts/notoSansJp.test.ts` falha se um caractere japonês do código ou das mensagens `pt` e `en` não estiver no subset, se o subset tiver caractere que o código não usa, ou se o `cmap` do woff2 versionado não for exatamente a lista do `.txt`. O woff2 é lido no próprio teste (`src/fonts/woff2Cmap.ts`), sem fontTools.

### Medido em 2026-12-01

- Subset: 15 caracteres (介作品実己歴紙紹経絡自表連集験), 16 glifos, 5 188 B. Dois arquivos estáticos (400 e 700) dariam 3,7 KB cada, em duas requisições; o variável fica num arquivo só, e toda página usa os dois pesos (eyebrow e rodapé).
- CSS a mais no build de produção (`next build --webpack`): 291 B, 72 B com gzip, no mesmo arquivo de CSS do layout. São o `@font-face`, a classe com `--font-noto-sans-jp`, o token `--font-jp` e a regra `:root :lang(ja)`. Sem fonte de reserva gerada (`adjustFontFallback: false`): a métrica da Arial não serve para kanji.
- Sem pré-carregamento: o cabeçalho `Link` de `/pt` continua só com a Space Grotesk. O woff2 é baixado quando um trecho `lang="ja"` aparece, isto é, em toda página (o 作品集 do rodapé).
- No navegador (Chromium do Playwright, build de produção), em `/pt`, `/pt/sobre`, `/pt/projetos`, `/pt/projetos/plataforma-de-servicos`, `/pt/experiencia`, `/pt/lab`, `/pt/contato`, `/en` e na 404: todo `[lang="ja"]` tem `notoSansJp` como primeira família, `document.fonts` mostra a face `notoSansJp 400 700` carregada, e nenhum elemento fora de `[lang="ja"]` usa a fonte.

`npm run medir:vitals` no build desta issue (commit `d29c3a9`, 5 rodadas, mediana; bruto em `docs/perf/2026-12-01-noto-sans-jp.json`):

| Página                              | Perfil  | FCP    | LCP          | CLS          | INP               |
| ----------------------------------- | ------- | ------ | ------------ | ------------ | ----------------- |
| /pt                                 | mobile  | 784 ms | 784 ms (bom) | 0,0000 (bom) | 264 ms (melhorar) |
| /pt/sobre                           | mobile  | 624 ms | 624 ms (bom) | 0,0015 (bom) | 552 ms (ruim)     |
| /pt/projetos                        | mobile  | 748 ms | 748 ms (bom) | 0,0000 (bom) | 408 ms (melhorar) |
| /pt/projetos/plataforma-de-servicos | mobile  | 676 ms | 676 ms (bom) | 0,0000 (bom) | 248 ms (melhorar) |
| /pt/experiencia                     | mobile  | 596 ms | 596 ms (bom) | 0,0002 (bom) | 168 ms (bom)      |
| /pt/lab                             | mobile  | 612 ms | 612 ms (bom) | 0,0006 (bom) | 152 ms (bom)      |
| /pt/contato                         | mobile  | 616 ms | 616 ms (bom) | 0,0000 (bom) | 136 ms (bom)      |
| /pt/nao-existe                      | mobile  | 600 ms | 600 ms (bom) | 0,0026 (bom) | 152 ms (bom)      |
| /en                                 | mobile  | 664 ms | 664 ms (bom) | 0,0000 (bom) | 200 ms (bom)      |
| /pt                                 | desktop | 312 ms | 312 ms (bom) | 0,0004 (bom) | 152 ms (bom)      |
| /pt/sobre                           | desktop | 236 ms | 236 ms (bom) | 0,0002 (bom) | 48 ms (bom)       |
| /pt/projetos                        | desktop | 212 ms | 212 ms (bom) | 0,0002 (bom) | 56 ms (bom)       |
| /pt/projetos/plataforma-de-servicos | desktop | 212 ms | 212 ms (bom) | 0,0002 (bom) | 72 ms (bom)       |
| /pt/experiencia                     | desktop | 204 ms | 204 ms (bom) | 0,0003 (bom) | 40 ms (bom)       |
| /pt/lab                             | desktop | 204 ms | 204 ms (bom) | 0,0003 (bom) | 40 ms (bom)       |
| /pt/contato                         | desktop | 236 ms | 236 ms (bom) | 0,0003 (bom) | 48 ms (bom)       |
| /pt/nao-existe                      | desktop | 192 ms | 192 ms (bom) | 0,0103 (bom) | 48 ms (bom)       |
| /en                                 | desktop | 236 ms | 236 ms (bom) | 0,0004 (bom) | 96 ms (bom)       |

Sem linha de base da `dev` medida na mesma hora: esta tabela não prova "sem piora". O INP no mobile de 136 a 552 ms, contra 48 a 112 ms em 2026-11-30, indica máquina carregada durante a medição; FCP e LCP também saíram acima dos de 2026-11-30 em parte das páginas. Para validar: medir a `dev` e esta branch em seguida, na mesma máquina ociosa. O CLS ficou "bom" em todas as páginas. O da 404 no desktop (0,0103, contra 0,0044 em 2026-11-30) vem quase todo de um deslocamento de 0,0100 no `p.notfound__numeral` aos cerca de 440 ms, a troca da Rubik Glitch, e não dos rótulos em japonês.

## Cache da CDN em produção (#231)

Medido em 2026-12-04 em `https://paulocampos.dev.br`, depois do lançamento `v2026.12.04` (commit 4a8eb7e), com `curl -I` duas vezes por rota. Só registra o que a Vercel entrega nos cabeçalhos. **Não é comparável com a linha de base de 2026-11-30**, que foi medida em `next start` local, sem CDN (ver "Limites do método") e antes das páginas estáticas (#260).

| Rota | `x-vercel-cache` (1ª e 2ª) | `cache-control` |
| --- | --- | --- |
| `/en`, `/pt`, `/pt/sobre`, `/pt/experiencia`, `/pt/contato` | `HIT`, `HIT` | `public, max-age=0, must-revalidate` |
| `/pt/projetos/plataforma-de-servicos` | `HIT`, `HIT` | `public, max-age=0, must-revalidate` |
| `/pt/journal/observabilidade-na-pratica`, `/pt/journal/feed.xml` | `HIT`, `HIT` | `public, max-age=0, must-revalidate` |
| `/pt/projetos`, `/pt/journal` | `MISS`, `MISS` | `private, no-cache, no-store, max-age=0, must-revalidate` |

- **Medido:** as páginas estáticas saem do CDN. `/pt/projetos` e `/pt/journal` saem `MISS` com `no-store`. O `set-cookie: NEXT_LOCALE` aparece em todas as respostas, inclusive nas `HIT`, então ele não impede o cache das estáticas e `localeCookie: false` não é necessário para elas. Não foi testado se o cookie pesa nas duas listas.
- **Lido no código, não medido:** as duas listas fazem `await searchParams` (`src/app/[locale]/projetos/page.tsx`, `src/app/[locale]/journal/page.tsx`), e isso as torna dinâmicas. `/pt/projetos` lê `?tema=` e `?vista=`; `/pt/journal` lê `?tipo=`, `?assunto=`, `?q=` e `?vista=`. Onde mora o filtro é a decisão da #257. Não foi medido o cache com query string.
- **Não refeito aqui:** FCP e LCP. Ficam na #135. Rodar `medir:vitals` contra produção (`--base https://paulocampos.dev.br`) cria uma linha de base nova, com CDN e rede, que não se compara com a de 2026-11-30. Para isolar só o efeito das páginas estáticas, repetir a medição no build local.

## Onde mora o filtro de `/journal` e `/projetos` (#257)

Decisão do Paulo, 2026-12-04: **o filtro fica no servidor.** `/journal` e `/projetos` continuam dinâmicas (`ƒ`) por escolha, não por esquecimento.

- Os `<form method="get">` de `JournalPage.tsx` e `ProjectsPage.tsx` mandam o filtro na query, e as páginas leem `searchParams`. O filtro funciona sem JavaScript, e a entrada é validada em `parseJournalQuery` e `parseProjectsQuery`.
- Em produção as duas rotas saem `MISS` com `private, no-cache, no-store` (seção anterior).
- TTFB medido em 2026-12-04 em `https://paulocampos.dev.br`, com `curl -s -o /dev/null -w '%{time_starttransfer}'`, 5 medidas por rota, de uma máquina só (em segundos): `/pt/sobre` (estática) 0,93 · 0,29 · 0,17 · 0,08 · 0,29; `/pt/journal` 1,21 · 0,40 · 0,19 · 0,27 · 0,29; `/pt/projetos` 0,30 · 0,29 · 0,30 · 0,26 · 0,26. A primeira medida de cada rota é a fria. A diferença entre estática e dinâmica some no ruído. É indicativo, não é dado de campo, e não foi guardado em `docs/perf/`.
- Motivos: funcionar sem JavaScript, listas pequenas (6 artigos e 6 projetos, sendo 5 casos e 1 open source, por idioma) e nenhum ganho medido. O M10 (#135) não pede otimização que a medição não peça.
- Opção do filtro no cliente (`useSearchParams` dentro de `Suspense`): descartada por agora. Sem JavaScript a lista completa apareceria sem filtrar, e exigiria medir CLS e INP antes e depois.
- Opção de `s-maxage` nas duas rotas: **testada só em parte.** Num build local de produção, o Next não sobrescreve o `Cache-Control` definido em `headers()` para essas rotas (`public, s-maxage=3600, stale-while-revalidate=86400` saiu nas quatro variantes testadas, todas em `pt`: `/pt/journal`, `/pt/journal?tipo=artigo`, `/pt/projetos` e `/pt/projetos?vista=lista`). **Não foi medido** o `x-vercel-cache` na CDN da Vercel, que só um deploy de preview prova. Risco anotado, **inferido e não medido**: se a CDN guarda uma cópia por URL, como se espera, `?q=` é texto livre e cada busca nova geraria entrada nova.
- Gatilho para reabrir: o Speed Insights de campo mostrar TTFB ou LCP dessas duas rotas acima das estáticas, ou tráfego que torne a função por visita um custo. A #135 acompanha o dado de campo.

## Speed Insights

- O componente `<SpeedInsights />` e o pacote `@vercel/speed-insights` já estão no layout raiz (`src/app/[locale]/layout.tsx`). Fora da Vercel o script `/_vercel/speed-insights/script.js` devolve 404, e isso é esperado.
- Para ligar de fato, no painel da Vercel: abrir o projeto, ir em Speed Insights e ativar. Só vale depois do deploy (#72) e depende de uma ação sua. A #73 revisa analytics e Speed Insights.
- Sem meta numérica nesta fase. Depois de alguns dias de tráfego real, comparar o p75 do Speed Insights com esta tabela.
