# Auditoria WCAG 2.2 AA

Data: 2026-11-30. Build de produção local da branch `test/66-auditoria-a11y` (`next start`, porta 3901). Issue #66.

## Como foi medido

- axe-core 4.10.2 com as regras `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` e `best-practice`, em 9 tipos de página (home, sobre, projetos, dois casos, experiência, lab, contato, 404), em pt e en, em 1440 (mouse) e 390 (toque), nos temas escuro e claro e com o menu mobile aberto.
- Contraste de texto calculado por elemento (cor do texto contra o fundo opaco mais próximo), em pt, 1440 e 390, nos dois temas.
- Teclado só com Tab, Shift+Tab, Enter, Espaço e Esc, em pt, 1440, nas 9 páginas: ordem, foco visível, anel contra o fundo, foco coberto, skip link.
- Reflow a 320 px e a 400% (320x256), zoom de texto a 200%, espaçamento de texto do 1.4.12 injetado.
- Emulações: `prefers-reduced-motion`, `forced-colors`, JavaScript desligado.
- Árvore de acessibilidade do Playwright, anotada. **Não é um teste com NVDA, VoiceOver ou Orca.**

## Resultado

Sem violação de WCAG no axe depois das correções. Ficam abertos o 2.2.2 (#107) e as limitações abaixo.

| Critério | Resultado | Evidência |
|---|---|---|
| 1.1.1 Conteúdo não textual | Passa | Nenhum `<img>`; SVGs decorativos com `aria-hidden`; a cena 3D da home tem `role="img"` com descrição e o canvas fica dentro de `aria-hidden`. |
| 1.3.1 Informação e relações | Passa | Um `<h1>` por página, sem salto de nível; landmarks `header`, `nav` com nome, `main`, `footer`; o painel de assuntos do /lab deixou de ser `aside` dentro de região. |
| 1.3.2 Sequência significativa | Passa | A ordem do DOM acompanha a leitura. |
| 1.3.4 Orientação | Passa | Nenhuma regra de `orientation`. |
| 1.3.5 Propósito do campo | Não se aplica | Sem formulário. |
| 1.4.1 Uso de cor | Passa | Página atual com sublinhado; links e estados com borda ou sublinhado. |
| 1.4.3 Contraste (mínimo) | Passa | Todos os textos passam nos dois temas, com uma exceção que não é falha: o rótulo "VER" do cursor, com opacidade 0 fora do modo de visualização. Texto sobre a cena 3D e o sol não foi medido por pixel (axe marca como incompleto). |
| 1.4.4 Redimensionar texto | Passa | 200% sem perda. |
| 1.4.5 Imagens de texto | Passa | Sem texto em imagem; o título em contorno é texto. |
| 1.4.10 Reflow | Passa | Sem rolagem horizontal em 320 px e a 400% em todas as páginas. A lista do caso (`case-nav__list`) rola na horizontal por desenho. |
| 1.4.11 Contraste não textual | Passa | Anel de foco com 3,2:1 ou mais nos dois temas (token `--focus` do tema escuro passou de #6f93ff para #4d7cff); bordas de botões e ícones acima de 6,9:1. |
| 1.4.12 Espaçamento de texto | Passa | O bloco final da home cortava; agora o título quebra. Nenhuma outra página corta. |
| 1.4.13 Conteúdo no hover ou foco | Passa com ressalva | Sem pop-ups; o botão de tema usa `title` nativo e não foi testado o descarte com Esc. |
| 2.1.1 Teclado | Passa | Tudo operável; o menu mobile prende o foco e fecha com Esc. |
| 2.1.2 Sem armadilha | Passa | Tab volta ao topo em todas as páginas. |
| 2.2.2 Pausar, parar, ocultar | **Falha, aberta na #107** | A cena 3D da home e o wireframe da 404 e de /projetos se movem por mais de 5 s sem controle; só `prefers-reduced-motion` os desliga. |
| 2.3.1 Três flashes | Passa | `getAnimations()` vazio; a cortina é um fade único. A taxa de flashes não foi medida quadro a quadro. |
| 2.4.1 Ignorar blocos | Passa | Skip link leva o foco ao `main` em todas as páginas. |
| 2.4.2 Título da página | Passa depois da correção | Era "Paulo Campos" em tudo. Agora cada página tem título próprio em pt e en, a 404 inclusive. |
| 2.4.3 Ordem do foco | Passa | Pular, idioma, tema, logo, menu, conteúdo, rodapé. |
| 2.4.4 Finalidade do link | Passa | Nenhum link ambíguo; externos avisam "(abre em nova aba)". |
| 2.4.6 Cabeçalhos e rótulos | Passa | Títulos e rótulos descritivos. |
| 2.4.7 Foco visível | Passa | Todas as paradas têm contorno de 3 px. |
| 2.4.11 Foco não obscurecido | Passa | Nenhuma parada coberta, inclusive pelo botão de topo, em 1440 nas 9 páginas. |
| 2.5.1 Gestos de ponteiro | Passa | Só toque simples. |
| 2.5.2 Cancelamento do ponteiro | Passa | Sem ação no pressionar. |
| 2.5.3 Rótulo no nome | Passa | Os nomes acessíveis contêm o texto visível; setas ficam em `aria-hidden`. |
| 2.5.4 Ativação por movimento | Não se aplica | Sem movimento do dispositivo. |
| 2.5.7 Movimentos de arrastar | Não se aplica | Nada exige arrastar. |
| 2.5.8 Tamanho do alvo (mínimo) | Passa pela exceção de espaçamento | 11 links do rodapé e "← Projetos" têm 20 px de altura, mas os centros ficam a cerca de 30 px, e um círculo de 24 px em cada um não encosta no vizinho. Todos os alvos do menu mobile têm 44 px ou mais. |
| 3.1.1 Idioma da página | Passa com ressalva | `lang` correto em todas as páginas; ver a limitação da 404 abaixo. |
| 3.1.2 Idioma das partes | Passa | 実験, 作品集, 表紙 e 連絡 com `lang="ja"`; "PDF in English" com `lang="en"`. |
| 3.2.1 Em foco | Passa | Foco não muda o contexto. |
| 3.2.2 Em entrada | Passa | Trocar idioma é um clique explícito. |
| 3.2.3 Navegação consistente | Passa | O menu tem a mesma ordem em todas as páginas. |
| 3.2.4 Identificação consistente | Passa | Rótulos iguais em todas as páginas. |
| 3.2.6 Ajuda consistente | Não se aplica | Sem mecanismo de ajuda. |
| 3.3.x Assistência de entrada | Não se aplica | Sem formulário; o contato é por links. |
| 4.1.2 Nome, função, valor | Passa | Botão de tema com `aria-pressed`; menu com `aria-expanded` e `aria-controls`; `aria-current` correto; nenhum link ou botão sem nome. |
| 4.1.3 Mensagens de status | Passa depois da correção | Sem região `aria-live` própria. O anunciador de rota do Next lê o título novo cerca de 400 ms depois do clique, agora que o título muda a cada página. |

## Achados e destino

| Achado | Critério | Destino |
|---|---|---|
| Título igual em todas as páginas | 2.4.2 | Corrigido: títulos por página e título da 404 (`35ac7ae`, `fbd47c1`, `a566289`, `f62e460`). |
| Anel de foco do idioma a 2,48:1 contra o chip preenchido | 1.4.11 | Corrigido: anel por dentro e token de foco do tema escuro ajustado (`5b35aaf`, `f62e460`). |
| Bloco final da home cortava com espaçamento de texto | 1.4.12 | Corrigido (`e643676`, `a566289`). |
| `aside` do /lab dentro de região | axe, boa prática | Corrigido (`6afdea9`). |
| Movimento contínuo sem pausa | 2.2.2 | Aberto: #107, botão global para parar as animações. |
| 404 em branco com JavaScript desligado | robustez | Limitação: o Next entrega o conteúdo do not-found por streaming. |
| 404 sem `lang` e sem tema salvo no HTML inicial | 3.1.1 | Limitação: o HTML inicial da 404 vem do invólucro de erro do Next, sem o layout; o `lang` e o tema entram depois, no cliente. Resolve-se com `global-not-found`, ainda sem issue. |
| Dois `<title>` iguais em `/projetos/<slug inexistente>` depois da hidratação | higiene | Limitação: mesmo texto, nenhum efeito para quem usa a página; vem de manter o título da 404 no `generateMetadata` e na própria página. |
| Texto "(abre em nova aba)" repetido nas listas de /contato e /lab | informativo | Sem ação: é o nome acessível de cada link externo. |

## O que não foi verificado

- Leitor de tela real (NVDA, VoiceOver, Orca, TalkBack). A critério da #66 "teste com leitor de tela anotado" fica pendente de uma rodada manual: home, menu mobile aberto, `/projetos/<caso>` e `/contato`, em pt e en, anotando o que é lido.
- Contraste de texto sobre a cena 3D e o sol, por pixel.
- Taxa de flashes da cortina e da cena, quadro a quadro.
- Teclado em 390 e Tab até o rodapé em toque; o menu mobile foi testado à parte na #65.
- Varreduras de teclado, estrutura, reflow e árvore em en (só o axe foi rodado em en).
- 1.4.13 (descartar o `title` nativo do botão de tema).
- Zoom real do navegador a 400% (usado viewport de 320x256 como aproximação) e largura fracionária de 1023,5 px.

## Como repetir

1. `npm run build && npm run start` com `NEXT_PUBLIC_SITE_URL` apontando para o endereço local.
2. Injetar o axe-core 4.10.2 em cada página, depois de 1 s, e rodar com as tags acima.
3. Percorrer cada página só com Tab e conferir foco visível, ordem, skip link e foco depois de navegar.
4. Repetir em 320 px, a 400% e com o espaçamento de texto do 1.4.12.
