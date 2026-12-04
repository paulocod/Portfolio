# Cabeçalhos de segurança

Todos os cabeçalhos de segurança saem de um lugar só: `headers.config.ts`, usado pelo `next.config.ts` em `headers`. O `vercel.json` não define cabeçalhos; o teste `src/repo/vercel.test.ts` falha se voltar a definir, e `src/repo/headers.test.ts` confere cada valor e que nenhum cabeçalho se repete entre os dois arquivos.

A regra de `/(.*)` vem primeiro e as de caminho específico (o cache de `/imgs/:path*`) depois. Pela doc do Next (`next.config.js` > `headers`, "Header Overriding Behavior"), quando duas regras casam o mesmo caminho e definem a mesma chave, vale a última. Hoje as chaves não se cruzam; a ordem garante que uma regra específica futura possa sobrescrever a geral.

## Cabeçalhos

| Cabeçalho                    | Valor                                 | Por quê                                                                                                 |
| ---------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `X-Content-Type-Options`     | `nosniff`                             | O navegador não adivinha o tipo do arquivo.                                                             |
| `X-Frame-Options`            | `DENY`                                | Nenhum site embute o nosso em iframe. Fica junto com `frame-ancestors 'none'` para navegadores antigos. |
| `Strict-Transport-Security`  | `max-age=31536000; includeSubDomains` | Só HTTPS por um ano, subdomínios incluídos. Sem `preload`, de propósito.                                |
| `Permissions-Policy`         | ver abaixo                            | Desliga APIs que o site não usa.                                                                        |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`     | Para outra origem vai só a origem, e nada de HTTPS para HTTP.                                           |
| `Cross-Origin-Opener-Policy` | `same-origin`                         | Isola a janela de páginas de outra origem abertas a partir dela.                                        |
| `Content-Security-Policy`    | ver abaixo                            | Aplicada: o navegador bloqueia o que a política não permite.                                            |

`X-XSS-Protection` saiu: é obsoleto e os navegadores atuais o ignoram. A proteção equivalente é a CSP.

`Permissions-Policy`: `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), accelerometer=(), gyroscope=(), magnetometer=()`. `fullscreen` e `autoplay` não entram: o player do YouTube usa os dois.

`interest-cohort=()` ficou fora do `Permissions-Policy`: o FLoC foi descontinuado e o Chrome registra aviso de recurso desconhecido no console.

## CSP

A política vem de `cspDirectives(env)` e `buildCsp(env)` em `headers.config.ts`; `csp` é a política do ambiente do build.

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self';
style-src-elem 'self'; style-src-attr 'unsafe-inline';
img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self';
frame-src https://www.youtube-nocookie.com; worker-src 'self'; manifest-src 'self';
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

- Em `development` o `script-src` ganha `'unsafe-eval'` (o React usa `eval` para depuração só em desenvolvimento) e `https://va.vercel-scripts.com`, de onde o `@vercel/analytics` e o `@vercel/speed-insights` carregam o script de depuração. No build de produção os dois carregam de um caminho de 16 caracteres hexadecimais com `/script.js` no fim, na mesma origem (v2; a v1 usava `/_vercel/...`).
- `frame-src` libera só o embed do YouTube sem cookies, usado pelo vídeo do Journal depois do clique.
- As fontes vêm do `next/font` (self-host) e as imagens do `next/image` sem origem remota, por isso `font-src` e `img-src` ficam em `'self'`.
- `upgrade-insecure-requests` não entra: o HSTS e o redirect da Vercel já levam tudo para HTTPS.

### Por que sem nonce

No build local de 2026-12-03, só `/[locale]/journal` e `/[locale]/projetos` saem como dinâmicas (`ƒ`), porque leem `searchParams`; `home`, `sobre`, `experiencia`, `contato`, os posts, os casos, o feed e as imagens de compartilhamento são gerados no build. A medição em produção de 2026-12-02 (HTML com `Cache-Control: private, no-store`, `x-vercel-cache: MISS` e `set-cookie: NEXT_LOCALE`) é anterior à #229 (rotas dinâmicas) e não foi refeita. O cache de página é assunto da #135; não muda a razão abaixo.

O guia de CSP do Next (`node_modules/next/dist/docs/app/guides/content-security-policy.md`, "Static vs Dynamic Rendering with CSP") diz que nonce exige renderização dinâmica de todas as páginas: o nonce é aplicado na renderização do servidor, e uma página gerada no build não tem requisição para receber um. Aqui posts, casos, feed e imagens são gerados no build, e o nonce obrigaria a renderizar cada um por requisição; em `journal` e `projetos`, que já renderizam por requisição, ele não custaria renderização extra. Como a maior parte das páginas já é estática, o nonce desfaria o ganho de tê-las geradas no build. Por isso seguimos a seção "Without Nonces" do mesmo guia, com `'unsafe-inline'` para o script de abertura (tema, reveal e movimento). Nos estilos, `'unsafe-inline'` vale só para o atributo `style` (`style-src-attr`); folhas e `<style>` precisam vir da mesma origem (`style-src-elem 'self'`).

### Limite do `'unsafe-inline'`

`script-src` em produção é `'self' 'unsafe-inline'` por dois motivos: o script de abertura do `<head>` em `src/app/[locale]/layout.tsx` (tema, reveal e movimento, num único `<script>` inline) e os scripts inline que o próprio Next injeta em cada página (`self.__next_f.push(...)`, dados do RSC; 22 `<script>` sem `src` em `.next/server/app/pt.html`, medido em 2026-12-03). Tirar só o script de abertura não basta: sem `'unsafe-inline'` a hidratação das páginas quebra.

Com `'unsafe-inline'` a CSP não barra um script inline injetado: ela continua barrando origens externas, `eval`, `object` e `frame-ancestors`, mas é fraca contra XSS por injeção de HTML. O risco real é baixo hoje, porque o site não tem formulário, login nem conteúdo de visitante renderizado como HTML.

Saídas, nenhuma aplicada:

1. Hash na CSP (`'sha256-...'` no `script-src`). Os navegadores aceitam hash de script inline desde a CSP nível 2. O script de abertura é texto constante, então o hash só muda quando o código dele muda; os scripts do Next mudam por página, o que torna o hash inviável sem a saída 2.
2. SRI experimental do Next (seção "Subresource Integrity (Experimental)" do guia de CSP, citado acima): CSP estrita com hash e sem nonce, mantendo a geração estática. É experimental e não foi testada aqui.

Nonce não é saída: ver acima.

## Terceiros em produção

Conferido com a varredura por script (hoje `npm run csp`, spec do Playwright) em 2026-12-03 no build de produção local: 39 rotas, 2 temas e 3 larguras, nenhuma violação.

- `@vercel/analytics` e `@vercel/speed-insights` carregam da mesma origem (`/_vercel/*` no build local; na Vercel, um caminho com prefixo próprio, ver a seção CSP) e ficam cobertos por `script-src 'self'`. `va.vercel-scripts.com` só abre em `development`.
- YouTube só por `frame-src https://www.youtube-nocookie.com`, depois do clique no vídeo do Journal.
- Fontes (`next/font`) e imagens (`next/image`) são da mesma origem. Sem script, estilo, fonte ou imagem de CDN de terceiro.
- Sem formulário, segredo, login, Server Action nem endpoint que receba dado: não há fronteira de confiança no servidor. Se entrar formulário, passam a valer validação no servidor, CSRF, antispam e limite de taxa.

## Duração das funções

`vercel.json` fixa `maxDuration` de 30 s para `src/app/**/*.tsx`. O padrão não alcança `src/proxy.ts` nem os arquivos `.ts` de rota (feed, `llms.txt`, sitemap), que além disso são estáticos, e em página estática não há função para limitar. Na prática vale para as duas páginas dinâmicas (`journal` e `projetos`). Mantido: custo zero e protege essas duas contra uma invocação presa. Não foi verificado na Vercel qual é o limite padrão do plano hoje.

## Cadeia de suprimento

- `npm ci` com lockfile no CI e `dependency-review` em PR (barra a partir de `moderate`).
- O vermelho do job `Full Audit (informational)` é esperado quando houver aviso em dependência de desenvolvimento: ele não bloqueia o merge e não é exigido pela proteção de branch.
- Portão de segurança do CI (`Security Analysis`, check obrigatório): `npm audit --omit=dev --audit-level=moderate`. A auditoria completa roda no job `Full Audit (informational)`, que não bloqueia: ataques de cadeia de suprimento recentes atingem dependências de desenvolvimento por scripts de instalação, então o aviso importa, mas um alerta de ferramenta de build não deve travar o deploy do site.
- Assinaturas do registro (`Registry Signatures (informational)`): `npm audit signatures`, com até 3 tentativas e limite de 5 minutos no passo, fora do portão. Em 2026-12-03, de 5 execuções do CI, 2 falharam porque o endpoint de atestados do registro respondeu `OK` em vez de JSON para `icu-minify@4.15.3` nas 3 tentativas, só nos runners do GitHub; de uma máquina local o endpoint respondeu certo nas 6 chamadas. Como o `Security Analysis` é obrigatório para mesclar, a rajada travaria PRs sem relação com o código, então o controle ficou informativo. Se o job falhar, conferir o log: um erro `FETCH_ERROR` é o registro; uma assinatura inválida é achado de segurança e precisa de atenção, mesmo sem bloquear o merge.
- `.npmrc` com `ignore-scripts=true`: as dependências não rodam script de instalação no CI, na Vercel nem na máquina de desenvolvimento. Testado em 2026-12-03 com `npm ci --ignore-scripts` completo (o `installCommand` da Vercel é `npm ci`) e com `--omit=dev` (como o job `Build Test` do CI instala): build, `npm run smoke` (76 checagens) e `/_next/image` (200, o `sharp` usa binário pré-compilado) passaram. O projeto não tem script de ciclo de vida próprio, e o `playwright` baixa o navegador por `npx playwright install`, não por script de instalação. Três dependências do lockfile têm script de instalação que deixa de rodar: `@parcel/watcher` (compila do fonte se não houver binário) e `@swc/core` (`postinstall`), ambas vindas do `next-intl`, e `fsevents` (só macOS). Funcionam porque o binário pré-compilado chega por dependência opcional. O `@swc/core` só é usado pelo extrator de mensagens do `next-intl`, que o projeto não liga; se ligarem, um binário faltando aparece no `next dev`, não no CI. Não verificado: se o projeto na Vercel define `NODE_ENV=production`, o que mudaria o `npm ci` de lá.
- Dependabot com `cooldown: default-days: 7` no npm e nas actions: uma versão publicada há menos de 7 dias não vira PR. Vale só para atualizações de versão; as de segurança chegam sem espera. Valor escolhido sem medição. Não verificado: a interação do `cooldown` com `groups`.
- `min-release-age` do npm (11.10.0 em diante) não foi adotado: bloquearia instalar à mão uma versão recém-publicada que se precise de propósito (uma correção de segurança, por exemplo), e o `cooldown` do Dependabot já cobre os PRs automáticos.
- Secret scanning, push protection, alertas e atualizações de segurança do Dependabot estão ligados e sem alerta aberto (2026-12-03, conforme a #233). Os validity checks e os padrões fora de provedor ficam desligados: o projeto não tem segredo, então o custo de deixar assim é baixo.
- 2FA em npm e GitHub: confirmado pelo Paulo em 2026-12-03.

## Como medir

Com o build de produção rodando:

```
npx next build --webpack
npm run csp
```

`npm run csp` roda `e2e/csp.spec.ts`, que sobe o `next start` na porta 3100; `E2E_BASE` aponta para outro endereço e não sobe servidor. Um coletor de `securitypolicyviolation` entra em cada página antes dos scripts dela. O spec abre cada rota do `/sitemap.xml`, `/pt/nao-existe`, `/en/nao-existe`, `/pt/journal?vista=lista`, `/pt/journal?q=idempotencia` e `/pt/projetos?vista=lista` em 1280 px, com movimento ativo; em `/pt/journal/entrega-pelo-menos-uma-vez` clica no play e espera o iframe; em `/pt` troca o tema duas vezes; em `/pt/journal` preenche a busca e envia; em 390 px abre e fecha o menu. Falha se houver alguma violação, se alguma resposta vier sem `Content-Security-Policy` ou se as rotas inexistentes não devolverem 404. Um teste provoca uma violação de propósito para provar que o coletor enxerga. A matriz de dois temas e três larguras do script antigo saiu.

O `npm run smoke` (também no CI) confere, nas respostas de `/`, `/pt/nao-existe`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/imgs/profile-pic-lg.jpeg`, `/icon-192.png` e da primeira página do sitemap, cada cabeçalho com o valor do `headers.config.ts`, um só `Strict-Transport-Security`, a ausência de `X-XSS-Protection` e de `unsafe-eval` na CSP, e o `Cache-Control` de `/imgs`.

## Fase 2

Aplicada em 2026-12-02: o cabeçalho passou de `Content-Security-Policy-Report-Only` para `Content-Security-Policy`, com a mesma política, depois de `npm run csp` sem violação em produção. O `npm run csp` segue valendo: as violações aparecem como eventos no navegador, com a política aplicada ou não.

Se a CSP quebrar algo em produção:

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
- A Vercel serve o próprio HSTS (`max-age=63072000`) em `www`, em `/_vercel/*` e no redirect de http para https; ali o valor não vem do `headers.config.ts`.
- A `main` antiga serve `Cache-Control` imutável em 307, 404, sitemap, robots e imagens (o catch-all antigo). Quem visitou guarda essas respostas no navegador por até um ano. A `dev` já corrige; o efeito some conforme esses caches expiram.
