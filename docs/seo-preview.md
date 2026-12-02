# Conferir o preview de compartilhamento

Passo manual, feito depois do deploy de produção na Vercel. A URL do site sai de `src/utils/siteUrl.ts`: `NEXT_PUBLIC_SITE_URL` se definida; senão, em produção, o domínio de produção do projeto (`VERCEL_PROJECT_PRODUCTION_URL`, ou `https://paulocampos.dev.br` se a variável do sistema não estiver exposta); em preview, a URL do deploy (`VERCEL_URL`). Os robôs do LinkedIn e do WhatsApp não acessam `localhost` nem preview protegido por senha.

## O que conferir em cada link

Use pelo menos quatro URLs: a Home em `/pt` e em `/en`, um artigo e um post em vídeo do Journal (`/pt/journal/<slug>`).

- Título e descrição no idioma da página.
- Imagem de 1200×630 com a cena isométrica: a padrão nas páginas fixas e a do post, com título, resumo, tipo, assunto e tempo de leitura, nos posts.
- A URL mostrada é a canônica, com o domínio público.

## LinkedIn (Post Inspector)

1. Abra https://www.linkedin.com/post-inspector/ logado.
2. Cole a URL e clique em Inspect.
3. Confira título, descrição, imagem e o campo og:url.
4. Se a imagem antiga aparecer, clique em Inspect de novo: o inspector refaz o cache do LinkedIn para essa URL.

## WhatsApp

O WhatsApp não tem ferramenta pública de depuração; ele usa a mesma leitura de Open Graph do Facebook.

1. Abra https://developers.facebook.com/tools/debug/ logado, cole a URL e clique em Debug. Se o cache estiver velho, use Scrape Again.
2. Confira og:title, og:description, og:image (1200×630) e og:locale.
3. No celular, mande a URL para você mesmo (conversa "Você") e veja o cartão. O WhatsApp guarda o preview por URL: para testar de novo depois de uma mudança, acrescente um parâmetro qualquer, como `?v=2`.

## Se algo estiver errado

- Sem imagem: abra `<url>/opengraph-image` no navegador; precisa responder PNG de 1200×630.
- Domínio errado na imagem ou na URL: confira se o deploy é de produção, o domínio de produção do projeto na Vercel e se há uma `NEXT_PUBLIC_SITE_URL` sobrescrevendo; depois faça um novo deploy.
- Validação dos dados estruturados: https://search.google.com/test/rich-results com a URL da Home e de um post.

## Título e resumo fora do alfabeto latino

A imagem de compartilhamento usa só as fontes de `src/fonts/og`, cortadas para o alfabeto latino (U+0000–00FF, U+0131, U+0152–0153, U+02C6, U+02DA, U+02DC, U+2000–206F, U+20AC, U+2122, U+2190–2193, U+2212). Para um caractere fora disso, como 記事, o `next/og` buscaria uma fonte na rede durante o build. Por isso o Journal recusa título ou resumo com esses caracteres (`src/journal/schema.ts`, com a lista em `src/seo/ogCharset.ts`). Um post com japonês ou outro alfabeto no título ou no resumo precisa antes de uma fonte local com esses caracteres em `src/fonts/og`, carregada em `src/seo/ogFonts.ts`, e da faixa nova em `ogCharset.ts`.
