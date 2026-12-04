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

- `dependency-cruiser.config.mjs` guarda a tabela de camadas e gera uma regra `forbidden` por pasta, em `error`. O `npm run camadas` roda o `depcruise` sobre `src/`, e o CI o executa depois do type-check. A ferramenta resolve o módulo de verdade, então pega import relativo, alias `@/`, `import type` e `import()` dinâmico, em qualquer profundidade de pasta. O parser é o `swc`, porque o `dependency-cruiser` não aceita o TypeScript 7.0 como compilador.
- `src/repo/importLayers.test.ts` roda o `depcruise` sobre fixtures temporárias e confere que cada forma de import proibida é pega, que import de camada menor, da própria pasta e de arquivo de teste passa, que o `src/` real não tem violação e que toda pasta de `src/` está na tabela.

## Exceções temporárias

Nenhuma no momento. Se precisar abrir uma, a regra da pasta em `dependency-cruiser.config.mjs` ganha o arquivo em `from.pathNot`, com a issue que a remove na descrição do PR, e o teste passa a cobrir o caso.

## Aresta nova

Se um import legítimo contraria a tabela, o caminho é mover o código para a camada certa (por exemplo, o tipo ou a função compartilhada para uma pasta de camada menor), e não abrir exceção. Mudar a camada de uma pasta é decisão de arquitetura: altere a tabela aqui e em `dependency-cruiser.config.mjs`.
