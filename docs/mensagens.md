# Mensagens por namespace

Decisão da #140. Os textos ficam em um arquivo por namespace e por idioma, para páginas feitas em paralelo não disputarem o mesmo JSON.

## Onde ficam

- `src/messages/en/<Namespace>.json` e `src/messages/pt/<Namespace>.json`. O nome do arquivo é o namespace usado em `useTranslations` e `getTranslations` (por exemplo, `Home.json` vira `Home`).
- `src/messages/index.ts` junta os arquivos em um objeto por idioma (`en`, `pt`) e exporta `messages` e o tipo `Messages`, tirado do inglês. O português é tipado com `Messages`, então uma chave que falte no português quebra o typecheck. A paridade completa entre os idiomas é garantida pelo teste em `src/messages/messages.test.ts`.
- `src/i18n/request.ts` e `src/i18n/titles.ts` leem só esse objeto. Nenhum código nem teste importa um JSON de idioma direto: testes usam `import { en, pt } from '../messages'`.

## Página nova

Página nova cria o próprio namespace, sem acrescentar chaves no arquivo de outra página:

1. Criar `src/messages/en/<Namespace>.json` e `src/messages/pt/<Namespace>.json`, com as mesmas chaves.
2. Importar os dois em `src/messages/index.ts` e colocar o namespace nos objetos `en` e `pt`.
3. Rodar `npm test`.

## O que os testes garantem

`src/messages/messages.test.ts` falha se:

- `pt` e `en` não tiverem os mesmos namespaces, ou um namespace não tiver as mesmas chaves nos dois idiomas, em todos os níveis;
- dois arquivos do mesmo idioma tiverem o mesmo namespace com outra caixa (`Home.json` e `home.json`);
- um arquivo não estiver em `index.ts`, ou o objeto juntado não for igual ao conteúdo do arquivo;
- voltar a existir um JSON de idioma inteiro na raiz de `src/messages`;
- `request.ts` ou `titles.ts` importarem um JSON de idioma em vez do objeto juntado.

A divisão não mudou nenhuma chave nem valor: até o commit que removeu `en.json` e `pt.json`, um teste comparava o objeto juntado com os arquivos antigos, inclusive na ordem das chaves.
