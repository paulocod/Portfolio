# Testes que leem código-fonte

Classificação dos testes que usam `readFileSync` (issue #248). Medido em 2026-12-03 no commit 02835ea: **101 arquivos de teste e 291 ocorrências** (a issue citava 99 e 282, no commit ba89e27). O Vitest roda em `node`, sem DOM. Depois da medição, a #289 removeu o reveal de títulos (código sem uso) e os 3 testes dele desta lista, e o teste do `useInViewOnce` passou a ter arquivo próprio: hoje são 99 arquivos, e os totais da tabela já contam isso.

## Regra

Ler código-fonte só vale para dois fins:

1. **Conformidade de arquivo**: o teste prova uma propriedade estática do repositório, como a existência de um arquivo, um import ou a falta dele, `'use client'` ou servidor, uma configuração, a paridade das mensagens, ou onde uma API é usada.
2. **Regra de CSS**: o teste lê uma folha de estilo e prova uma regra, como `prefers-reduced-motion`, `:focus-visible`, tamanhos, tokens ou ausência de valor solto.

**Comportamento de cliente roda em navegador.** Foco devolvido, ouvintes e seus efeitos de limpeza, `IntersectionObserver`, `matchMedia`, persistência e troca de estado não se provam procurando o texto `addEventListener` no arquivo: o teste passa com o código quebrado, desde que o texto continue lá. Um novo teste desse tipo não entra; o comportamento vai para o Playwright (#249) ou, quando a conta é pura, para um teste de unidade de uma função extraída.

Nenhum teste foi removido ou alterado nesta issue. Os 12 candidatos continuam rodando até haver o substituto em navegador.

## Como foi classificado

Cada arquivo recebeu uma classe pelo uso mais fraco que ele faz do código lido. A classe sai de três sinais: o que o arquivo lê (extensão e caminho), os títulos dos testes e uma amostra das afirmações sobre o texto lido. Não li cada afirmação dos 101 arquivos: nos 12 candidatos e nos casos de fronteira li o trecho; nos demais a classe vem do alvo e dos títulos. Arquivos que misturam testes de renderização com leitura de código foram classificados só pela leitura de código.

**Critério dos casos de fronteira.** É **C** quando o texto lido afirma que um efeito, ouvinte, limpeza ou troca de estado existe, de modo que o comportamento só é provado pela presença do texto (`addEventListener`, `return () => ...dispose()`, `onError={... setAppear(0)}`). É **A** quando o texto afirma só um import, `'use client'`, a falta de uma biblioteca, ou a chamada de uma função que já tem teste de unidade próprio (`scrollBehavior(reducedMotion)` em `ScrollToTop`, o `useInViewOnce` na `TrajectoryTrack`, `themeBootScript` em `theme.test.ts`, a janela passada ao store em `hooks.test.tsx`). Foi essa regra que rebaixou `theme.test.ts` e o teste do reveal de títulos (removido na #289) e subiu `IsoScene` e `ContactPage`, depois da revisão independente.

**Recorte.** Entram só os arquivos que chamam `readFileSync` diretamente. Outros 12 testes leem código por helpers que o chamam (`cssBody` e `cssOrder` em `src/ui/cssRules.ts`, `readTokens` em `src/styles/parseTokens.ts`): `home/homeCss`, `journal/PostCard.wire`, `motion/capabilities`, `scene/sceneColors`, `seo/brand`, `styles/colorTokens`, `styles/isoTokens`, `styles/parseTokens`, `styles/scaleTokens`, `styles/typographyTokens`, `ui/Tag` e `ui/cssRules`. A revisão independente conferiu que nenhum é C; a maioria é regra de CSS ou de tokens, mas não os classifiquei um a um. A conta real de arquivos que leem fonte é, portanto, 113.

| Classe | Arquivos |
| --- | --- |
| Conformidade de arquivo (fica) | 46 |
| Regra de CSS (fica) | 41 |
| Comportamento de cliente lido como texto (candidato a E2E) | 12 |

## Candidatos a E2E

Ligados à issue do Playwright mínimo (#249). Cada linha diz o comportamento que o teste em navegador deveria provar.

| Arquivo | Comportamento a provar |
| --- | --- |
| `src/about/behavior.test.ts` | os planos da página Sobre acompanham o ponteiro fino e o scroll só com movimento permitido, e as variáveis `--layer-x` e `--layer-y` somem ao sair |
| `src/case/behavior.test.ts` | o índice lateral do caso marca a parte da leitura com `aria-current` ao rolar e chega à última parte no fim da página |
| `src/contact/ContactPage.test.tsx` | a cópia do e-mail limpa o timer ao desmontar o componente (o efeito de limpeza) |
| `src/experience/RoleDisclosure.test.tsx` | se o foco estava no `summary` quando a página hidrata, ele passa ao botão; clicar no corpo sem seleção fecha o cargo; `beforematch` (busca na página) abre o cargo |
| `src/i18n/switchLocale.test.ts` | trocar de idioma no navegador mantém o caminho, a query e o hash |
| `src/layout/MobileMenu.behavior.test.ts` | abrir leva o foco ao botão de fechar, Esc fecha e devolve o foco, Tab e Shift+Tab ficam presos no painel |
| `src/motion/MagneticButton.test.tsx` | o botão magnético só reage com ponteiro fino e movimento permitido, volta ao repouso e solta os ouvintes |
| `src/motion/MotionToggle.test.tsx` | clicar alterna o estado de movimento (`aria-pressed` e ícone de pausa ou play); com o sistema pedindo menos movimento o botão fica pressionado, `aria-disabled` e mostra o rótulo do sistema |
| `src/projects/Wireframe.test.tsx` | o wireframe só roda enquanto está na janela, acelera com o ponteiro ou o foco no cartão, desacelera ao soltar e volta ao desenho fixo ao parar, inclusive quando reduzir movimento liga com a página aberta |
| `src/scene/IsoCanvas.test.ts` | a câmera sobe com a elevação do ponteiro sem inclinar além de 8 graus, o SVG volta quando o contexto WebGL se perde e a cena redesenha quando ele volta, e a entrada dura até 800 ms (a conta da câmera é candidata a teste de unidade, extraindo uma função pura) |
| `src/scene/IsoScene.test.tsx` | uma falha do canvas e a passagem para o plano `static` com a página aberta devolvem o SVG (o valor `appear` volta a zero) |
| `src/transition/PageCurtain.test.tsx` | a cortina cobre a troca de página, reage a `popstate` e devolve o foco |

Dos cinco fluxos que a #249 lista, **dois** têm candidato acima: troca de idioma (`switchLocale`) e abrir e fechar o `RoleDisclosure`. O fluxo de **tema persistente** não tem par aqui: `theme.test.ts` executa o script de abertura com fakes de `localStorage` e de `matchMedia` e só lê o `layout.tsx` para conferir que o script é embutido; falta a prova em navegador, não a prova da lógica. A **cópia do e-mail** tem a lógica executada em `src/contact/copyFeedback.test.ts` (com `navigator.clipboard.writeText` simulado, a falha, a seleção de reserva e a limpeza do timer); `ContactPage.test.tsx` é candidato só pelo cleanup do efeito. O **artigo com vídeo** tem `src/journal/videoSeek.test.ts` e `src/journal/PostPage.test.tsx`. Para esses três não há prova em navegador, e o E2E da #249 seria a primeira. O menu do celular (`MobileMenu.behavior`) é um candidato a mais, fora da lista da #249.

## Os 99 arquivos

| Arquivo | Alvo lido | Classe | Nota |
| --- | --- | --- | --- |
| `src/about/about.css.test.ts` | `src/about/about.css` | regra de CSS |  |
| `src/about/behavior.test.ts` | `src/about/AboutLayers.tsx`, `src/app/[locale]/sobre/page.tsx`, `src/about/AboutNav.tsx` | comportamento de cliente lido como texto | os planos da página Sobre acompanham o ponteiro fino e o scroll só com movimento permitido, e as variáveis `--layer-x` e `--layer-y` somem ao sair |
| `src/app/icons.test.ts` | `src/app/icon.svg`, `src/app/favicon.ico`, `src/app/apple-icon.png` | conformidade de arquivo |  |
| `src/app/layout.test.ts` | `src/app/[locale]/layout.tsx` | conformidade de arquivo |  |
| `src/app/manifest.test.ts` | `public/manifest.json`, `src/app/[locale]/layout.tsx` | conformidade de arquivo |  |
| `src/case/behavior.test.ts` | `src/case/CaseNav.tsx`, `src/app/[locale]/projetos/[slug]/page.tsx` | comportamento de cliente lido como texto | o índice lateral do caso marca a parte da leitura com `aria-current` ao rolar e chega à última parte no fim da página |
| `src/case/case.css.test.ts` | `src/case/case.css` | regra de CSS |  |
| `src/contact/ContactPage.test.tsx` | `src/contact/ContactPage.tsx`, `src/contact/CopyEmail.tsx` | comportamento de cliente lido como texto | a cópia do e-mail limpa o timer ao desmontar o componente (o efeito de limpeza) |
| `src/contact/contact.css.test.ts` | `src/contact/contact.css`, `src/contact/copy-email.css`, `src/contact/CopyEmail.tsx` | regra de CSS |  |
| `src/contact/contactRoute.test.ts` | `src/app/[locale]/contato/page.tsx` | conformidade de arquivo |  |
| `src/content/contactLinks.test.ts` | `src/content/contactLinks.ts`, `src/layout/SiteFooter.tsx`, `src/layout/footerLinks.ts` | conformidade de arquivo |  |
| `src/experience/RoleDisclosure.test.tsx` | `src/experience/RoleDisclosure.tsx`, `src/experience/experience.css` | comportamento de cliente lido como texto | se o foco estava no `summary` quando a página hidrata, ele passa ao botão; clicar no corpo sem seleção fecha o cargo; `beforematch` (busca na página) abre o cargo |
| `src/experience/experience.css.test.ts` | `src/experience/experience.css` | regra de CSS |  |
| `src/experience/experienceRoute.test.ts` | `src/app/[locale]/experiencia/page.tsx` | conformidade de arquivo |  |
| `src/fonts/notoSansJp.test.ts` | varre `src/` (caminhos montados no teste) | conformidade de arquivo |  |
| `src/home/FeaturedProjects.test.tsx` | `src/home/home-featured.css` | regra de CSS |  |
| `src/home/Hero.test.tsx` | `src/home/Hero.tsx` | conformidade de arquivo |  |
| `src/home/HomeMarquee.test.tsx` | `src/home/home-marquee.css` | regra de CSS |  |
| `src/home/HomeSections.test.tsx` | `src/fonts/noto-sans-jp.txt`, `src/home/home-contact.css` | conformidade de arquivo | também confere CSS literal |
| `src/home/RecentPosts.test.tsx` | `src/home/home-posts.css`, `src/home/RecentPosts.tsx` | conformidade de arquivo | também confere CSS literal |
| `src/home/Trajectory.test.tsx` | `src/home/home-trajectory.css`, `src/home/home-section.css` | regra de CSS |  |
| `src/home/hero.css.test.ts` | `src/home/hero.css`, `src/layout/layout.css` | regra de CSS |  |
| `src/home/home-tablet.css.test.ts` | `src/home/home-trajectory.css` | regra de CSS |  |
| `src/home/homePage.test.ts` | `src/app/[locale]/page.tsx`, `src/components/HomeClient.tsx`, `src/components/sections/HomeSection.tsx` | conformidade de arquivo |  |
| `src/i18n/alternates.test.ts` | `src/app/[locale]/page.tsx` | conformidade de arquivo |  |
| `src/i18n/config.test.ts` | `i18n.ts`, `src/i18n.ts`, `src/i18n/request.ts` | conformidade de arquivo |  |
| `src/i18n/knownRoutes.test.ts` | `src/i18n/knownRoutes.ts` | conformidade de arquivo |  |
| `src/i18n/notFound.test.ts` | `src/proxy.ts`, `src/app/[locale]/layout.tsx` | conformidade de arquivo |  |
| `src/i18n/switchLocale.test.ts` | `src/layout/LanguageSwitch.tsx` | comportamento de cliente lido como texto | trocar de idioma no navegador mantém o caminho, a query e o hash |
| `src/journal/JournalPage.test.tsx` | `src/app/[locale]/journal/page.tsx`, `src/app/[locale]/journal/loading.tsx`, `src/app/[locale]/journal/[slug]/loading.tsx` | conformidade de arquivo |  |
| `src/journal/journal.css.test.ts` | `src/journal/journal.css`, `src/journal/post-page.css`, `src/ui/filter-chip.css` | regra de CSS |  |
| `src/journal/journalConfig.test.ts` | `next.config.mjs` | conformidade de arquivo |  |
| `src/journal/post-page.css.test.ts` | `src/journal/post-page.css` | regra de CSS |  |
| `src/journal/post-parts.css.test.ts` | `src/journal/post-parts.css`, `src/journal/journal.css`, `src/home/RecentPosts.tsx` | regra de CSS |  |
| `src/layout/Cursor.test.tsx` | `src/layout/Cursor.tsx` | conformidade de arquivo |  |
| `src/layout/MenuIcon.test.tsx` | `src/layout/MenuIcon.tsx` | conformidade de arquivo |  |
| `src/layout/MobileMenu.behavior.test.ts` | `src/layout/MobileMenu.tsx`, `src/layout/SiteHeaderView.tsx` | comportamento de cliente lido como texto | abrir leva o foco ao botão de fechar, Esc fecha e devolve o foco, Tab e Shift+Tab ficam presos no painel |
| `src/layout/ScrollToTop.test.tsx` | `src/layout/ScrollToTop.tsx`, `src/components/ScrollToTopButton.tsx`, `src/components/ScrollToTopClient.tsx` | conformidade de arquivo |  |
| `src/layout/SiteFooter.test.tsx` | `src/layout/SiteFooter.tsx` | conformidade de arquivo |  |
| `src/layout/SiteHeader.test.tsx` | `src/layout/SiteHeader.tsx` | conformidade de arquivo |  |
| `src/layout/layout.css.test.ts` | `src/layout/layout.css`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/globals.css` | regra de CSS |  |
| `src/layout/menuIcon.css.test.ts` | `src/layout/menu-icon.css` | regra de CSS |  |
| `src/layout/mobile-menu.css.test.ts` | `src/layout/mobile-menu.css`, `src/layout/layout.css`, `src/layout/MobileMenu.tsx` | regra de CSS |  |
| `src/layout/responsive.css.test.ts` | `src/layout/mobile-menu.css`, `src/journal/journal.css`, `src/projects/projects.css` | regra de CSS |  |
| `src/layout/rootLayout.test.ts` | `src/app/[locale]/layout.tsx`, `src/layout/fonts.ts`, `src/app/global-not-found.tsx` | conformidade de arquivo |  |
| `src/messages/messages.test.ts` | `src/i18n/request.ts`, `src/i18n/titles.ts` | conformidade de arquivo |  |
| `src/motion/MagneticButton.test.tsx` | `src/motion/MagneticButton.tsx` | comportamento de cliente lido como texto | o botão magnético só reage com ponteiro fino e movimento permitido, volta ao repouso e solta os ouvintes |
| `src/motion/MotionToggle.test.tsx` | `src/motion/MotionToggle.tsx`, `src/motion/motion-toggle.css` | comportamento de cliente lido como texto | clicar alterna o estado de movimento (`aria-pressed` e ícone de pausa ou play); com o sistema pedindo menos movimento o botão fica pressionado, `aria-disabled` e mostra o rótulo do sistema |
| `src/motion/animatedProperties.test.ts` | `src/layout/layout.css`, `src/motion/motion-off.css` | regra de CSS |  |
| `src/motion/hooks.test.tsx` | `src/motion/hooks.ts` | conformidade de arquivo |  |
| `src/motion/listSwap.css.test.ts` | `src/motion/list-swap.css`, `src/projects/ProjectsPage.tsx`, `src/journal/JournalPage.tsx` | regra de CSS |  |
| `src/motion/magnetic.css.test.ts` | `src/motion/magnetic.css` | regra de CSS |  |
| `src/motion/motion-off.css.test.ts` | `src/motion/motion-off.css`, `src/app/[locale]/layout.tsx`, `src/home/home-trajectory.css`, `src/contact/copy-email.css`, `src/reveal/boot.ts` | regra de CSS |  |
| `src/motion/scriptMotion.test.ts` | varre `src/` (caminhos montados no teste) | conformidade de arquivo |  |
| `src/motion/sideIndex.css.test.ts` | `src/motion/side-index.css`, `src/case/CaseNav.tsx`, `src/journal/PostToc.tsx` | regra de CSS |  |
| `src/notfound/NotFoundPage.test.tsx` | `src/notfound/NotFoundPage.tsx` | conformidade de arquivo |  |
| `src/notfound/fontScope.test.ts` | `src/notfound/rubik.ts`, `src/app/global-not-found.tsx`, `src/notfound/notfound.css` | conformidade de arquivo |  |
| `src/notfound/notFoundRoute.test.ts` | `src/app/global-not-found.tsx`, `next.config.mjs`, `src/notfound/rubik.ts` | conformidade de arquivo |  |
| `src/notfound/notfound.css.test.ts` | `src/notfound/notfound.css` | regra de CSS |  |
| `src/projects/Wireframe.test.tsx` | `src/projects/Wireframe.tsx` | comportamento de cliente lido como texto | o wireframe só roda enquanto está na janela, acelera com o ponteiro ou o foco no cartão, desacelera ao soltar e volta ao desenho fixo ao parar, inclusive quando reduzir movimento liga com a página aberta |
| `src/projects/projects.css.test.ts` | `src/projects/projects.css` | regra de CSS |  |
| `src/projects/projectsRoute.test.ts` | `src/app/[locale]/projetos/page.tsx`, `src/components/Projects.tsx`, `src/components/ProjectCard.tsx` | conformidade de arquivo |  |
| `src/projects/wireframe.css.test.ts` | `src/projects/wireframe.css`, `src/projects/Wireframe.tsx` | regra de CSS |  |
| `src/repo/cspViolacoes.test.ts` | `package.json` | conformidade de arquivo |  |
| `src/repo/dependabot.test.ts` | `.github/dependabot.yml` | conformidade de arquivo |  |
| `src/repo/headers.test.ts` | `vercel.json`, `next.config.mjs` | conformidade de arquivo |  |
| `src/repo/imageSizes.test.ts` | varre `src/` (caminhos montados no teste) | conformidade de arquivo |  |
| `src/repo/importLayers.test.ts` | `src/ui/Foo.tsx`, `src/home/Foo.tsx`, `src/content/data/a.ts` | conformidade de arquivo |  |
| `src/repo/redirects.test.ts` | `next.config.mjs` | conformidade de arquivo |  |
| `src/repo/semTailwind.test.ts` | `package.json`, `biome.json`, `src/app/[locale]/globals.css` | conformidade de arquivo |  |
| `src/repo/smoke.test.ts` | `package.json` | conformidade de arquivo |  |
| `src/repo/vercel.test.ts` | `vercel.json` | conformidade de arquivo |  |
| `src/repo/workflows.test.ts` | `ci.yml`, `dependency-review.yml`, `release.yml` | conformidade de arquivo |  |
| `src/reveal/useInViewOnce.test.ts` | `src/reveal/useInViewOnce.ts` | conformidade de arquivo |  |
| `src/scene/IsoCanvas.test.ts` | `src/scene/IsoCanvas.tsx` | comportamento de cliente lido como texto | a câmera sobe com a elevação do ponteiro sem inclinar além de 8 graus, o SVG volta quando o contexto WebGL se perde e a cena redesenha quando ele volta, e a entrada dura até 800 ms (a conta da câmera é candidata a teste de unidade, extraindo uma função pura) |
| `src/scene/IsoFallback.test.tsx` | `src/scene/IsoFallback.tsx` | conformidade de arquivo |  |
| `src/scene/IsoScene.test.tsx` | `src/scene/IsoScene.tsx`, `src/scene/IsoCanvas.tsx` | comportamento de cliente lido como texto | uma falha do canvas e a passagem para o plano `static` com a página aberta devolvem o SVG (o valor `appear` volta a zero) |
| `src/scene/scene.css.test.ts` | `src/scene/scene.css` | regra de CSS |  |
| `src/seo/og.test.tsx` | `src/seo/ogFonts.ts`, `src/seo/ogImage.tsx` | conformidade de arquivo |  |
| `src/styles/accentOnElevated.test.ts` | varre `src/` (caminhos montados no teste) | regra de CSS |  |
| `src/styles/articleTitles.test.ts` | varre `src/` (caminhos montados no teste) | regra de CSS |  |
| `src/styles/colorScheme.test.ts` | `src/styles/tokens.css` | regra de CSS |  |
| `src/styles/controlBorders.test.ts` | `src/projects/projects.css` | regra de CSS |  |
| `src/styles/cssImports.test.ts` | `src/scene/scene.css`, `src/scene/IsoScene.tsx` | regra de CSS | lê as folhas de estilo e o código para conferir regras e importações |
| `src/styles/noLiterals.test.ts` | `src/styles/tokens.css`, `src/seo/ogImage.tsx`, `src/styles/reset.css` | regra de CSS | lê as folhas de estilo e o código para conferir regras e importações |
| `src/styles/noLooseSpacing.test.ts` | `src/styles/tokens.css`, `src/layout/layout.css` | regra de CSS | lê as folhas de estilo e o código para conferir regras e importações |
| `src/styles/reset.test.ts` | `src/styles/reset.css`, `src/app/[locale]/layout.tsx` | regra de CSS | lê as folhas de estilo e o código para conferir regras e importações |
| `src/styles/structuralRules.test.ts` | `src/layout/layout.css`, `src/layout/mobile-menu.css`, `src/home/hero.css` | regra de CSS |  |
| `src/styles/wiring.test.ts` | `src/app/[locale]/layout.tsx`, `src/layout/fonts.ts`, `src/notfound/rubik.ts` | regra de CSS | lê as folhas de estilo e o código para conferir regras e importações |
| `src/theme/ThemeToggle.test.tsx` | `src/theme/theme-toggle.css`, `src/layout/PrimaryNav.tsx` | conformidade de arquivo | também confere CSS literal |
| `src/theme/theme-fade.css.test.ts` | `src/theme/theme-fade.css`, `src/app/[locale]/layout.tsx` | regra de CSS |  |
| `src/theme/theme.test.ts` | `src/app/[locale]/layout.tsx` | conformidade de arquivo |  |
| `src/transition/PageCurtain.test.tsx` | `src/transition/PageCurtain.tsx` | comportamento de cliente lido como texto | a cortina cobre a troca de página, reage a `popstate` e devolve o foco |
| `src/ui/Button.test.tsx` | `src/ui/button.css`, `src/motion/motion-off.css` | regra de CSS |  |
| `src/ui/FilterChip.test.tsx` | `src/ui/filter-chip.css`, `src/motion/motion-off.css` | regra de CSS |  |
| `src/ui/IconButton.test.tsx` | `src/ui/icon-button.css`, `src/motion/motion-off.css` | regra de CSS |  |
| `src/ui/SearchField.test.tsx` | `src/ui/search-field.css`, `src/motion/motion-off.css` | regra de CSS |  |
| `src/ui/ViewToggle.test.tsx` | `src/ui/view-toggle.css`, `src/motion/motion-off.css` | regra de CSS |  |
| `src/utils/siteUrl.test.ts` | `src/utils/siteUrl.ts` | conformidade de arquivo |  |

## Limites desta classificação

- É uma leitura minha, com critério escrito acima, e não uma verificação automática: um arquivo de fronteira pode mudar de classe numa revisão.
- Os cerca de 70 arquivos A e B fora da amostra conferida pela revisão independente foram classificados pelo alvo lido e pelos títulos, sem leitura das afirmações.
- A coluna "Alvo lido" lista até três caminhos que aparecem como texto no teste; testes que montam o caminho em código aparecem como "varre `src/`".
- Parte dos 12 candidatos mistura testes de renderização no servidor (que provam HTML, e ficam) com os que leem o texto do componente. Quando o E2E entrar, só os segundos são substituídos.
- Os comportamentos descritos para os candidatos vêm do que o teste afirma; não conferi que o código faz o que o teste descreve.
