# GEO e AEO

Escopo pequeno e com prazo: a evidência de que isso traga resultado é bem mais fraca que a de SEO, e as práticas ainda mudam. Só entra o que custa pouco e é reversível.

## Rastreadores de IA

Decisão do Paulo, 2026-12-02: busca com citação entra, treino fica de fora. Quem busca e cita devolve link; quem treina não devolve link nem crédito, e o que já foi coletado não volta.

A lista fica em `src/seo/aiCrawlers.ts` e o `src/app/robots.ts` a publica em `/robots.txt`. Os nomes vêm do que as empresas documentam até onde eu conhecia, e não foram reconferidos nas páginas delas em 2026-12-02: conferir antes de confiar, e rever a lista de tempos em tempos.

| Grupo             | Rastreador           | Empresa      |
| ----------------- | -------------------- | ------------ |
| Busca com citação | `OAI-SearchBot`      | OpenAI       |
| Busca com citação | `ChatGPT-User`       | OpenAI       |
| Busca com citação | `PerplexityBot`      | Perplexity   |
| Busca com citação | `Perplexity-User`    | Perplexity   |
| Busca com citação | `Claude-SearchBot`   | Anthropic    |
| Busca com citação | `Claude-User`        | Anthropic    |
| Treino            | `GPTBot`             | OpenAI       |
| Treino            | `ClaudeBot`          | Anthropic    |
| Treino            | `Google-Extended`    | Google       |
| Treino            | `CCBot`              | Common Crawl |
| Treino            | `Applebot-Extended`  | Apple        |
| Treino            | `Bytespider`         | ByteDance    |
| Treino            | `meta-externalagent` | Meta         |

- `Google-Extended` só controla o uso para treino do Gemini. Bloqueá-lo não afeta a busca do Google.
- O `robots.txt` só vale para quem o obedece. Raspadores que o ignoram não são barrados, e nada do que já foi coletado é apagado.
- Cada grupo repete as regras de `/api/` e `/_next/`, porque um rastreador que casa com um grupo próprio ignora o grupo `*`.
- Para mudar a decisão, é uma edição das duas listas.

## `llms.txt`

`/llms.txt` descreve o site e aponta as páginas principais em inglês e português, com a descrição de cada uma tirada de `src/messages`. O texto sai de `src/seo/llms.ts` e a rota é estática. O padrão ainda não tem adoção comprovada: é opcional, barato e reversível. Para tirar, apague `src/app/llms.txt` e o item do smoke.

## Entidade

O `Person` da home (`src/seo/jsonLd.tsx`) leva `name`, `url`, `jobTitle`, `description`, `image`, `knowsAbout` e `sameAs` (GitHub, LinkedIn, Medium, dev.to e TabNews), nos dois idiomas. Os endereços ficam em `src/content/contactLinks.ts` e os temas de `knowsAbout` em `Seo.KnowsAbout`.

## O que não coube

- **Resposta primeiro em Sobre, Experiência e caso:** a abertura do Sobre já diz quem é e o que faz, em HTML do servidor. O texto definitivo das três depende do conteúdo real da #136, que ainda tem marcadores de exemplo.
- **Teste manual com assistentes:** fazer 5 perguntas sobre o Paulo e o portfólio em 2 ou 3 assistentes com busca, e registrar o que citam, erram e ignoram, com data. Só faz sentido com o site no ar e o conteúdo real; fica com o Paulo e entra aqui quando feito.
