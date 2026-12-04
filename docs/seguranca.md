# Segurança

Resultado da auditoria da #188, feita em 2026-12-02 no commit `ed8aa9c` da `dev` e contra `https://paulocampos.dev.br` (deploy `dpl_HMEoUktHuUeqPr38rKMJBtVLhyJH`, commit `c6510d4` da `main`). Sem achado alto nem médio.

## Verificado

| Item                          | Resultado                                                                                                                                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm audit --omit=dev`        | 0 vulnerabilidades.                                                                                                                                                                                                                                                 |
| Dependabot                    | Nenhum alerta aberto. O #35 (`swiper`, crítico) fechou sozinho (`fixed`, 2026-12-02 19:15 UTC) depois que o GitHub reprocessou o grafo, porque o `swiper` saiu do `package.json` e do lockfile. Os demais estão `fixed`.                                            |
| `.github/dependabot.yml`      | npm semanal (menores e patch agrupados, `three` e `@react-three` fora do grupo, major de Next e React ignorado) e Actions mensal, todos contra a `dev`.                                                                                                             |
| Segredos                      | `gitleaks git`: 186 commits, nenhum vazamento. `gitleaks dir`: 16 achados, todos em `.next/` (artefato de build fora do git, chaves de preview do Next). Na Vercel só existem `NODE_ENV` e `NEXT_PUBLIC_SITE_URL` (o domínio).                                      |
| Cabeçalhos no ar              | CSP aplicada, COOP, HSTS, `nosniff`, Referrer-Policy e Permissions-Policy em 11 rotas, incluindo a 404, o feed e a imagem de compartilhamento.                                                                                                                      |
| CSP                           | `npm run csp` (spec do Playwright, também no CI): as rotas do sitemap, as 404, as URLs com query, o vídeo, a troca de tema, a busca e o menu no celular, sem violação. Até 2026-12-03 a varredura era um script com 2 temas e 3 larguras (39 rotas).                                                                                                                                        |
| Entrada                       | `q`, `vista`, `tipo`, `assunto` e `tema` não refletem HTML (texto escapado) e passam por allowlist; parâmetro inválido não dá 500; slug malicioso dá 404; `//evil.com` vira redirect para o caminho `/evil.com` no mesmo domínio; `/_next/image` recusa URL remota. |
| Passada do `security-auditor` | Sem achado alto ou médio, um baixo e quatro informativos (abaixo).                                                                                                                                                                                                  |

## Achados

- **Baixo, custo:** as páginas índice renderizam por requisição e saem `private, no-store`, sem cache de CDN, e o projeto não tem regra de rate limit. Um fluxo de GETs vira invocação de função em cada um. Quem resolve é a #135 (página estática com cache). Até lá: regra de rate limit no Vercel Firewall e teto em Spend Management, que não foram conferidos no painel.
- **Informativo, CSP:** com `'unsafe-inline'` em `script-src`, a CSP não segura um `<script>` injetado; segura script externo, exfiltração por `connect-src` e `img-src`, `base-uri`, `form-action` e `frame-ancestors`. Hoje não há sink de entrada. Decidir o nonce junto com a #135 e levar a Fase 2 (enforce) com `'unsafe-inline'`.
- **Informativo, 404 global:** confia em `x-site-locale` em caminhos que o proxy não pega (com ponto); só troca o idioma da própria 404, entre `en` e `pt`.
- **Informativo, HSTS:** `includeSubDomains` obriga HTTPS em todo subdomínio por um ano. Decisão do Paulo.
- **Informativo, `release.yml`:** `contents: write` no nível do workflow; pode descer para o job. Opcional.

## Depois da auditoria

- Feito: proteção de segredos no push ligada em 2026-12-02 (`secret_scanning_push_protection: enabled`).
- Pendente: plano, Spend Management, Firewall e Deployment Protection da Vercel não foram lidos; o rate limit recomendado até a #135 depende disso.
