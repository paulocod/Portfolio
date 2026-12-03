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

- `noRestrictedImports` no `biome.json`, um `override` por pasta, em `error`. Pega import relativo, alias `@/`, `import type` e `import()` dinâmico. O `npm run lint` e o CI a aplicam. O padrão olha o texto do import, então o relativo é ancorado na profundidade do arquivo (`../nome` para arquivos no primeiro nível da pasta, `../../nome` em `content/data/`): assim `../projects` dentro de `content/data/` é o irmão e passa, e `../../projects` é a camada e falha. Subpasta nova com código precisa de um override por profundidade; o teste avisa.
- `src/repo/importLayers.test.ts` guarda a tabela: confere que as únicas arestas contra a hierarquia são as exceções abaixo, que toda pasta de `src/` está na tabela, que as quatro formas do padrão de cada override proíbem exatamente o que a tabela implica e que há um override por arquivo só para quem usa uma exceção. Mudar a tabela sem mudar a config (ou o contrário) falha o teste.

## Exceções temporárias

Cada uma é um `override` por arquivo no `biome.json` que libera só a pasta da exceção; qualquer outro import proibido nesses arquivos continua barrado.

| Aresta | Arquivos | Sai em |
|---|---|---|
| `content → i18n` (hoje só tipo; a config libera a pasta `i18n` inteira nesses arquivos) | `content/data/projects.ts`, `content/localized.ts`, `content/projects.ts`, `content/roles.ts`, `content/usage.ts` | #236 |
| `content → projects` | `content/data/projects.ts`, `content/projects.ts` | #236 |
| `seo → journal` | `seo/jsonLd.tsx`, `seo/ogCard.ts`, `seo/sitemap.ts` | #235 |

Ao tirar uma exceção, remova a linha em `EXCEPTIONS` do teste e o `override` do arquivo no `biome.json` (o que sobra do arquivo passa a seguir a regra da pasta). O teste falha se uma exceção continuar listada sem ser usada, e também se sobrar um override de arquivo sem uso.

## Aresta nova

Se um import legítimo contraria a tabela, o caminho é mover o código para a camada certa (por exemplo, o tipo ou a função compartilhada para uma pasta de camada menor), e não abrir exceção. Mudar a camada de uma pasta é decisão de arquitetura: altere a tabela aqui, em `src/repo/importLayers.test.ts` e o `override` da pasta no `biome.json`.
