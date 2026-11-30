# Performance: medição de LCP, INP e CLS

Issue #70. Procedimento para medir as três métricas por página em build de produção e a linha de base de 2026-11-30.

## Como medir

1. Gerar e subir o build de produção, com o endereço do site apontando para a porta usada: `NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build && npm run start`.
2. Ter o Chromium do Playwright: `npx playwright install chromium` (uma vez).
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
- As contas estão em `src/perf/vitals.ts`, com testes.

### Limites do método

- É medição de laboratório em servidor local (`next start`): sem CDN e sem a compressão e o cache da Vercel. Serve para comparar antes e depois, não como número de campo. O de campo vem do Speed Insights.
- O Chromium roda sem GPU, com WebGL por software. O tempo da cena 3D e o INP perto dela não valem como os de um aparelho real.
- O INP só cobre as interações do roteiro acima.
- O LCP saiu igual ao FCP em todas as páginas: o primeiro texto pintado já é o maior elemento. Por isso a tabela traz as duas colunas.

## Linha de base

Data: 2026-11-30. Build de produção da `dev` no commit `2e01cd2`, servidor local, Intel Core i5-1334U, Chromium 1255 (Playwright 1.65.1), 5 rodadas por página, mediana.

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

Tudo na faixa "bom". O CLS é idêntico nas 5 rodadas de cada página. O LCP da primeira rodada sai de 100 a 200 ms acima das outras, por causa do aquecimento do servidor, e a mediana o descarta.

## O que a linha de base mostrou

1. **CLS de `/pt/contato` no mobile: 0,0558, de 6 a 100 vezes o das outras páginas.** Um único deslocamento, depois de as fontes carregarem: os eventos de carga das fontes (JetBrains Mono, Space Mono, Space Grotesk e Inter) terminam por volta de 1,9 s, e o deslocamento vem em seguida, na região do título, nos canais de contato e no rodapé. Hipótese: troca da fonte de reserva pela fonte final, já que três delas têm `preload: false` em `src/app/[locale]/layout.tsx`. Para validar: carregar as fontes com preload ou reservar as métricas da fonte e ver o deslocamento sumir. Fica para a #67.
2. **CLS de `/pt` no desktop com as animações paradas: de 0,0469 a 0,0506, contra 0,0027 com animações.** Era o item que a #107 deixou para esta issue. Um deslocamento entre 300 e 400 ms, no contorno do título do hero, na faixa de palavras, no menu e no botão magnético. Hipótese: o servidor sempre responde com o movimento completo e, ao hidratar, o cliente descobre a escolha guardada e troca a estrutura desses componentes (título dividido em linhas, botão magnético), o que muda a altura. O mesmo acontece com quem tem `prefers-reduced-motion`. Para validar: renderizar os componentes com a mesma geometria nos dois estados e conferir que o CLS volta a cerca de 0,003. Sem issue ainda.
3. **FCP da 404 no mobile: 1840 ms, contra 610 a 660 ms nas outras páginas** (no desktop, 400 ms contra 170 a 210 ms). Consistente com a #66: o conteúdo da 404 chega por streaming e só aparece depois do JavaScript. Para validar: comparar com uma 404 renderizada no servidor (`global-not-found`).
4. **INP de `/pt/projetos` no mobile: 112 ms**, o maior da tabela, ainda abaixo de 200 ms. Causa não investigada.

## Speed Insights

- O componente `<SpeedInsights />` e o pacote `@vercel/speed-insights` já estão no layout raiz (`src/app/[locale]/layout.tsx`). Fora da Vercel o script `/_vercel/speed-insights/script.js` devolve 404, e isso é esperado.
- Para ligar de fato, no painel da Vercel: abrir o projeto, ir em Speed Insights e ativar. Só vale depois do deploy (#72) e depende de uma ação sua. A #73 revisa analytics e Speed Insights.
- Sem meta numérica nesta fase. Depois de alguns dias de tráfego real, comparar o p75 do Speed Insights com esta tabela.
