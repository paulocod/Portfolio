# Cabeçalhos de segurança

Todos os cabeçalhos de segurança saem de um lugar só: `headers.config.mjs`, usado pelo `next.config.mjs` em `headers`. O `vercel.json` não define cabeçalhos; o teste `src/ci/vercel.test.ts` falha se voltar a definir, e `src/config/headers.test.ts` confere cada valor e que nenhum cabeçalho se repete entre os dois arquivos.

A regra de `/(.*)` vem primeiro e as de caminho específico (o cache de `/imgs/:path*`) depois. Pela doc do Next (`next.config.js` > `headers`, "Header Overriding Behavior"), quando duas regras casam o mesmo caminho e definem a mesma chave, vale a última. Hoje as chaves não se cruzam; a ordem garante que uma regra específica futura possa sobrescrever a geral.

## Cabeçalhos

| Cabeçalho                             | Valor                                 | Por quê                                                                                                 |
| ------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `X-Content-Type-Options`              | `nosniff`                             | O navegador não adivinha o tipo do arquivo.                                                             |
| `X-Frame-Options`                     | `DENY`                                | Nenhum site embute o nosso em iframe. Fica junto com `frame-ancestors 'none'` para navegadores antigos. |
| `Strict-Transport-Security`           | `max-age=31536000; includeSubDomains` | Só HTTPS por um ano, subdomínios incluídos. Sem `preload`, de propósito.                                |
| `Permissions-Policy`                  | ver abaixo                            | Desliga APIs que o site não usa.                                                                        |
| `Referrer-Policy`                     | `strict-origin-when-cross-origin`     | Para outra origem vai só a origem, e nada de HTTPS para HTTP.                                           |
| `Cross-Origin-Opener-Policy`          | `same-origin`                         | Isola a janela de páginas de outra origem abertas a partir dela.                                        |
| `Content-Security-Policy-Report-Only` | ver abaixo                            | Fase 1: mede as violações sem bloquear nada.                                                            |

`X-XSS-Protection` saiu: é obsoleto e os navegadores atuais o ignoram. A proteção equivalente é a CSP.

`Permissions-Policy`: `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), accelerometer=(), gyroscope=(), magnetometer=()`. `fullscreen` e `autoplay` não entram: o player do YouTube usa os dois.

`interest-cohort=()` ficou fora do `Permissions-Policy`: o FLoC foi descontinuado e o Chrome registra aviso de recurso desconhecido no console.

## CSP

A política vem de `cspDirectives(env)` e `buildCsp(env)` em `headers.config.mjs`; `cspReportOnly` é a política do ambiente do build.

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self';
style-src-elem 'self'; style-src-attr 'unsafe-inline';
img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self';
frame-src https://www.youtube-nocookie.com; worker-src 'self'; manifest-src 'self';
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

- Em `development` o `script-src` ganha `'unsafe-eval'` (o React usa `eval` para depuração só em desenvolvimento) e `https://va.vercel-scripts.com`, de onde o `@vercel/analytics` e o `@vercel/speed-insights` carregam o script de depuração. No build de produção os dois carregam de `/_vercel/...`, mesma origem.
- `frame-src` libera só o embed do YouTube sem cookies, usado pelo vídeo do Journal depois do clique.
- As fontes vêm do `next/font` (self-host) e as imagens do `next/image` sem origem remota, por isso `font-src` e `img-src` ficam em `'self'`.
- `upgrade-insecure-requests` não entra: em Report-Only ele é ignorado.

### Por que sem nonce

As páginas são geradas no build, mas não ficam no CDN: medido em produção e no staging em 2026-12-02, o HTML sai com `Cache-Control: private, no-store`, `x-vercel-cache: MISS` e `set-cookie: NEXT_LOCALE`, por causa do cookie de idioma do next-intl. O cache de página é assunto da #135; não muda a razão abaixo.

O guia de CSP do Next (`node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`, "Static vs Dynamic Rendering with CSP") diz que nonce exige renderização dinâmica de todas as páginas: o nonce é aplicado na renderização do servidor, e uma página gerada no build não tem requisição para receber um. Aqui as páginas são geradas no build, e o nonce obrigaria a renderizar cada uma por requisição. Por isso seguimos a seção "Without Nonces" do mesmo guia, com `'unsafe-inline'` para o script de abertura (tema, reveal e movimento). Nos estilos, `'unsafe-inline'` vale só para o atributo `style` (`style-src-attr`); folhas e `<style>` precisam vir da mesma origem (`style-src-elem 'self'`).

## Como medir

Com o build de produção rodando:

```
npx next build --webpack
npx next start -p 3000
npm run csp
```

`CSP_BASE` troca o endereço (padrão `http://localhost:3000`). O script abre cada rota do `/sitemap.xml`, `/pt/nao-existe`, `/en/nao-existe`, `/pt/journal?vista=lista`, `/pt/journal?q=idempotencia` e `/pt/projetos?vista=lista`, nos temas escuro e claro, em 1440, 768 e 390 px. Em 390 abre e fecha o menu; em `/pt/journal/entrega-pelo-menos-uma-vez` clica no play e espera o iframe; em `/pt` troca o tema pelo botão duas vezes; em `/pt/journal` preenche a busca e envia. Imprime as violações agrupadas por diretiva, origem bloqueada e rota, e sai com código 1 se houver alguma violação, se alguma resposta vier sem `Content-Security-Policy-Report-Only` ou se as rotas inexistentes não devolverem 404.

O `npm run smoke` (também no CI) confere, nas respostas de `/`, `/pt/nao-existe`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/imgs/profile-pic-lg.jpeg`, `/icon-192.png` e da primeira página do sitemap, cada cabeçalho com o valor do `headers.config.mjs`, um só `Strict-Transport-Security`, a ausência de `X-XSS-Protection` e de `unsafe-eval` na CSP, e o `Cache-Control` de `/imgs`.

O redirecionamento 308 de `/pt/lab` (vem do `redirects()` do `next.config.mjs`) NÃO entra nessa checagem: medido em `next start` local em 2026-12-02, ele sai sem nenhum dos cabeçalhos de segurança, ao contrário do 307 de `/` (que vem do proxy) e dos 404. É uma resposta sem corpo, e o navegador segue para a página, que tem todos os cabeçalhos. Na Vercel, o staging serve o `Referrer-Policy` nesse 308 (observado em 2026-12-02), então o comportamento difere entre o `next start` e a plataforma. O destino e o status do 308 continuam conferidos pelo smoke.

## Fase 2

Depois de `npm run csp` sem violação, o cabeçalho passa de `Content-Security-Policy-Report-Only` para `Content-Security-Policy`, com o ok do Paulo.

Ordem:

1. Merge na `dev`.
2. `CSP_BASE=<url do staging> npm run csp` contra o deploy da `dev` na Vercel (público, sem Deployment Protection).
3. Só com zero violações, `dev` para `main`, e `npm run csp` de novo contra o domínio.

Volta, se a CSP quebrar algo em produção:

1. Instant Rollback na Vercel primeiro: os cabeçalhos ficam gravados no build de cada deployment, então voltar o deployment volta os cabeçalhos.
2. Revert do commit na `dev`, depois `dev` para `main`.
3. Desfazer o rollback no painel. Enquanto ele estiver ativo, a Vercel não promove sozinha os próximos deploys.

## O que não foi aplicado

- `sandbox` no iframe do YouTube: ganho pequeno e risco de quebrar o player.
- `report-to` e `report-uri`: um endpoint de relatório seria infra nova e receberia dado de visitante.
- `Cross-Origin-Embedder-Policy` e `Cross-Origin-Resource-Policy`: o site não usa nada que peça isolamento entre origens, e o COEP passaria a exigir que o embed do YouTube cooperasse.
- Nonce: ver acima.
- `upgrade-insecure-requests` e `trusted-types`: opcionais; podem entrar depois da Fase 2.

## Riscos abertos

- HSTS com `includeSubDomains` obriga HTTPS em todo subdomínio do domínio por um ano. Quais subdomínios existem ou vão existir é decisão do Paulo.
- A Vercel serve o próprio HSTS (`max-age=63072000`) em `www`, em `/_vercel/*` e no redirect de http para https; ali o valor não vem do `headers.config.mjs`.
- A `main` antiga serve `Cache-Control` imutável em 307, 404, sitemap, robots e imagens (o catch-all antigo). Quem visitou guarda essas respostas no navegador por até um ano. A `dev` já corrige; o efeito some conforme esses caches expiram.
