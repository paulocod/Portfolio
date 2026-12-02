# Cabeçalhos de segurança

Todos os cabeçalhos de segurança saem de um lugar só: `headers.config.mjs`, usado pelo `next.config.mjs` em `headers`. O `vercel.json` não define cabeçalhos; o teste `src/ci/vercel.test.ts` falha se voltar a definir, e `src/config/headers.test.ts` confere cada valor e que nenhum cabeçalho se repete entre os dois arquivos.

A regra de `/(.*)` vem primeiro e as de caminho específico (o cache de `/imgs/:path*`) depois. Pela doc do Next (`next.config.js` > `headers`, "Header Overriding Behavior"), quando duas regras casam o mesmo caminho e definem a mesma chave, vale a última. Hoje as chaves não se cruzam; a ordem garante que uma regra específica futura possa sobrescrever a geral.

## Cabeçalhos

| Cabeçalho                             | Valor                                                          | Por quê                                                                                                 |
| ------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `X-Content-Type-Options`              | `nosniff`                                                      | O navegador não adivinha o tipo do arquivo.                                                             |
| `X-Frame-Options`                     | `DENY`                                                         | Nenhum site embute o nosso em iframe. Fica junto com `frame-ancestors 'none'` para navegadores antigos. |
| `Strict-Transport-Security`           | `max-age=31536000; includeSubDomains`                          | Só HTTPS por um ano, subdomínios incluídos. Sem `preload`, de propósito.                                |
| `Permissions-Policy`                  | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | Desliga APIs que o site não usa.                                                                        |
| `Referrer-Policy`                     | `strict-origin-when-cross-origin`                              | Para outra origem vai só a origem, e nada de HTTPS para HTTP.                                           |
| `Cross-Origin-Opener-Policy`          | `same-origin`                                                  | Isola a janela de páginas de outra origem abertas a partir dela.                                        |
| `Content-Security-Policy-Report-Only` | ver abaixo                                                     | Fase 1: mede as violações sem bloquear nada.                                                            |

`X-XSS-Protection` saiu: é obsoleto e os navegadores atuais o ignoram. A proteção equivalente é a CSP.

`interest-cohort=()` ficou fora do `Permissions-Policy`: o FLoC foi descontinuado e o Chrome registra aviso de recurso desconhecido no console.

## CSP

A política vem de `cspDirectives(env)` e `buildCsp(env)` em `headers.config.mjs`; `cspReportOnly` é a política do ambiente do build.

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self';
frame-src https://www.youtube-nocookie.com; worker-src 'self' blob:; manifest-src 'self';
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

- Em `development` o `script-src` ganha `'unsafe-eval'` (o React usa `eval` para depuração só em desenvolvimento) e `https://va.vercel-scripts.com`, de onde o `@vercel/analytics` e o `@vercel/speed-insights` carregam o script de depuração. No build de produção os dois carregam de `/_vercel/...`, mesma origem.
- `frame-src` libera só o embed do YouTube sem cookies, usado pelo vídeo do Journal depois do clique.
- As fontes vêm do `next/font` (self-host) e as imagens do `next/image` sem origem remota, por isso `font-src` e `img-src` ficam em `'self'`.
- `upgrade-insecure-requests` não entra: em Report-Only ele é ignorado.

### Por que sem nonce

O guia de CSP do Next (`node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`, "Static vs Dynamic Rendering with CSP") diz que nonce exige renderização dinâmica de todas as páginas: o nonce é aplicado na renderização do servidor, e uma página gerada no build não tem requisição para receber um. O site é estático, então seguimos a seção "Without Nonces" do mesmo guia, com `'unsafe-inline'` para o script de abertura (tema, reveal e movimento) e para os estilos.

## Como medir

Com o build de produção rodando:

```
npx next build --webpack
npx next start -p 3000
npm run csp
```

`CSP_BASE` troca o endereço (padrão `http://localhost:3000`). O script abre cada rota do `/sitemap.xml` e `/pt/nao-existe`, nos temas escuro e claro, em 1440, 768 e 390 px; em 390 abre e fecha o menu; em `/pt/journal/entrega-pelo-menos-uma-vez` clica no play e espera o iframe. Imprime as violações agrupadas por diretiva, origem bloqueada e rota, e sai com código 1 se houver alguma.

## Fase 2

Depois de `npm run csp` sem violação, o cabeçalho passa de `Content-Security-Policy-Report-Only` para `Content-Security-Policy`, com o ok do Paulo.
