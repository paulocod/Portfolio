# Camadas de import entre pastas de `src/`

Uma pasta só importa de pasta de camada com número **menor**. Pastas da mesma camada não se importam entre si. A regra vale para código de produção; arquivos `*.test.ts` e `*.test.tsx` ficam fora, porque os de `home`, `i18n`, `journal` e `seo` importam rotas de `app`.

| Camada | Pastas |
|---|---|
| 0, base | `ui`, `utils`, `styles`, `messages`, `fonts` |
| 1 | `content`, `theme` |
| 2 | `motion`, `i18n` |
| 3 | `reveal`, `scene`, `transition`, `layout` |
| 4 | `seo` |
| 5, domínio | `projects`, `case` |
| 6, features | `about`, `contact`, `experience`, `journal`, `notfound` |
| 7, composição | `home` |
| 8, borda | `app`, `proxy.ts` |

`app` e `proxy.ts` são a borda e importam de qualquer camada; ninguém importa deles. `repo` (testes do repositório) e `perf` (contas que só o script `medir-web-vitals` usa) não são importadas por código de produção.

## Como é fiscalizada

- `noRestrictedImports` no `biome.json`, um `override` por pasta, em `error`. Pega import relativo, alias `@/` e `import type`. O `npm run lint` e o CI a aplicam.
- `src/repo/importLayers.test.ts` guarda a tabela: confere que as únicas arestas contra a hierarquia são as exceções abaixo e que o `biome.json` proíbe, para cada pasta, exatamente o que a tabela implica. Mudar a tabela sem mudar a config (ou o contrário) falha o teste.

## Exceções temporárias

Cada uma é um `override` por arquivo no `biome.json` que libera só a pasta da exceção; qualquer outro import proibido nesses arquivos continua barrado.

| Aresta | Arquivos | Sai em |
|---|---|---|
| `content → i18n` (só tipo) | `content/data/projects.ts`, `content/localized.ts`, `content/projects.ts`, `content/roles.ts`, `content/usage.ts` | #236 |
| `content → projects` | `content/data/projects.ts`, `content/projects.ts` | #236 |
| `seo → journal` | `seo/jsonLd.tsx`, `seo/ogCard.ts`, `seo/sitemap.ts` | #235 |

Ao tirar uma exceção, remova o `override` do arquivo no `biome.json` e a linha em `EXCEPTIONS` do teste; o teste falha se uma exceção continuar listada sem ser usada.

## Aresta nova

Se um import legítimo contraria a tabela, o caminho é mover o código para a camada certa (por exemplo, o tipo ou a função compartilhada para uma pasta de camada menor), e não abrir exceção. Mudar a camada de uma pasta é decisão de arquitetura: altere a tabela aqui, em `src/repo/importLayers.test.ts` e o `override` da pasta no `biome.json`.
