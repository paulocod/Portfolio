# 404 global

Decisão da #112, medida no build de produção (`next build` e `next start`, Next 16.4.6).

## O problema

Toda 404 saía como o "casco de erro" do Next: `<html id="__next_error__">`, sem `lang`, sem `data-theme` e sem texto no HTML do servidor. O conteúdo só aparecia depois do JavaScript. Valia para rotas sem prefixo de idioma (`/xx`, `/projetos`, `/sobre`) e também para `/pt/xx` e para um projeto que não existe.

| Endereço                     | Antes                                |
| ---------------------------- | ------------------------------------ |
| `/xx`, `/projetos`, `/sobre` | casco de erro, sem `lang`, sem texto |
| `/pt/xx`                     | casco de erro, sem `lang`, sem texto |
| `/pt/projetos/nao-existe`    | casco de erro, sem `lang`, sem texto |

## O que foi comparado

1. **`global-not-found` (experimental, `experimental.globalNotFound`).** Com a flag ligada e o catch-all mantido ele nunca é usado: `/xx` e `/projetos` casam com `[locale]`, e `/pt/xx` casa com `[locale]/[...rest]`. Tirando o catch-all, ele serve `/pt/xx` com HTML pronto, mas é uma página estática única: só em inglês, sem menu, com o layout refeito à mão. `/xx` e `/pt/projetos/inexistente` continuam no casco de erro, mesmo com `dynamicParams = false`.
2. **Tratar no `proxy.ts` (escolhida).** O proxy decide se a rota existe. Se não existe, reescreve para `/<idioma>/nao-encontrada` com status 404. A página é renderizada pelo servidor dentro do layout normal.

## Por que o proxy

- Funciona para todos os casos da tabela acima, em um só mecanismo.
- A 404 sai no idioma da URL (`/pt/xx` em português) ou no padrão (`en`) quando não há idioma válido.
- Usa o layout de sempre: `lang`, `data-theme`, skip link, menu e rodapé no HTML do servidor.
- Não depende de uma flag experimental.

## Como funciona

- `src/i18n/knownRoutes.ts`: `notFoundTarget(pathname)` devolve `null` se a rota existe, ou o caminho da 404 do idioma.
- `src/proxy.ts`: o matcher cobre toda rota de página (fora `_next`, `_vercel` e arquivos com ponto) e tudo sob `/en` e `/pt`. Rota que existe vai para o next-intl; rota que não existe recebe `NextResponse.rewrite(..., { status: 404 })` com `x-robots-tag: noindex`.
- `src/app/[locale]/nao-encontrada/page.tsx`: fixa o idioma com `setRequestLocale` e mostra `NotFoundPage`. O título vem do `<title>` da própria página, porque a resposta reescrita com status 404 não aplica `generateMetadata`.
- Não há catch-all nem `not-found.tsx` de rota. `/pt/nao-encontrada` digitado direto também responde 404.

## Manutenção

A tabela de rotas vem de `navItems` (`src/layout/nav.ts`), de `CASE_SLUGS` e da função `exists` em `knownRoutes.ts`. O teste `knownRoutes.test.ts` percorre todas as pastas de `src/app/[locale]`, inclusive as aninhadas, monta uma URL concreta para cada `page.tsx` (os segmentos dinâmicos recebem o primeiro slug de caso) e exige que o proxy a reconheça. Uma página nova que não esteja na tabela falha o teste. Ao criar uma rota, ela entra em `navItems` ou em `exists`.

O matcher do proxy tem dois itens: toda rota de página sem ponto, fora `_next` e `_vercel`, e tudo sob `/en` e `/pt`, mesmo com ponto, porque abaixo do prefixo de idioma só existe página ou 404 (por exemplo `/pt/xx.php`).

## Resultado

Mediana de 5 rodadas, `npm run medir:vitals` no build de produção. Dados em `docs/perf/2026-11-30-404-global-mobile.json` e `docs/perf/2026-11-30-404-global-desktop.json`.

| Página                   | Perfil  | FCP antes | FCP depois | CLS depois |
| ------------------------ | ------- | --------- | ---------- | ---------- |
| `/pt/nao-existe`         | mobile  | 1840 ms   | 548 ms     | 0,0010     |
| `/xx`                    | mobile  | n/m       | 544 ms     | 0,0010     |
| `/pt/nao-existe`         | desktop | 400 ms    | 160 ms     | 0,0043     |
| `/xx`                    | desktop | n/m       | 184 ms     | 0,0043     |
| `/pt` (referência)       | mobile  | 616 ms    | 616 ms     | 0,0000     |
| `/pt/sobre` (referência) | mobile  | 552 ms    | 552 ms     | 0,0023     |

n/m: não medido antes.

Acessibilidade: axe-core 4.10.2 com as regras `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` e `best-practice`, em `/pt/nao-existe`, `/en/nao-existe`, `/xx` e `/pt/projetos/inexistente`, a 1440 e 390 px, nos temas escuro e claro: 0 violações nas 16 combinações (1 item "incompleto" em cada, o contraste do texto sobre a cena e o sol, que o axe não mede por pixel).

## Limites

- Um `notFound()` chamado dentro de uma página que existe (por exemplo, o slug de um projeto removido depois da checagem do proxy) ainda cai no casco de erro. O proxy checa os slugs antes, então isso só acontece se a lista e a página divergirem.
- O proxy agora roda em toda rota de página, não só na raiz e nas com idioma. O custo medido ficou dentro do ruído das outras páginas.
