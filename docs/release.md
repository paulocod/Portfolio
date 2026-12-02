# Lançamento

Como uma mudança sai da `dev` e chega à produção, o que conferir na virada do domínio e como voltar atrás. As listas de configuração no GitHub e na Vercel são para conferir: o estado atual dos painéis não foi lido para escrever este documento.

## Fluxo `dev` → `main`

1. Cada issue vira um PR contra a `dev`, com título em Conventional Commits (`feat(seo): ...`, `fix(design): ...`, `ci: ...`). Esses PRs entram por squash, e o título vira o commit na `dev`.
2. A `dev` publica um deploy de preview na Vercel a cada push (`git.deploymentEnabled` do `vercel.json` só liga `main` e `dev`).
3. Para lançar, abra um PR da `dev` para a `main` com título convencional (por exemplo `chore(release): lançamento do redesign`).
4. Esse PR entra por **merge commit**, não por squash. Com squash, a `main` ganha um commit que não existe na `dev`, as duas divergem e o PR seguinte repete os commits já promovidos e pode conflitar. Com merge commit, a `main` guarda os commits da `dev` como estão, cada um com título convencional e número do PR (#185, #187...), as duas branches ficam alinhadas e a lista de mudanças de cada versão sai dos PRs reais.
5. O merge na `main` dispara o deploy de produção na Vercel e o workflow `Release`, que cria a tag e o GitHub Release (seção seguinte).

## Versões e changelog

### Tag por data

O workflow `Release` dá a cada push na `main` que ele processa uma tag `vAAAA.MM.DD` (CalVer) com a data UTC do commit que disparou, por exemplo `v2026.12.02`. Um segundo lançamento no mesmo dia vira `v2026.12.02.2`, depois `.3`. Semver não diz nada num site: não há API nem consumidor para avisar de quebra, e a data responde o que importa, quando aquilo foi ao ar.

O workflow `.github/workflows/release.yml` roda em push na `main` e por disparo manual (`workflow_dispatch`, para refazer). É o único workflow com `contents: write`, usa só o `GITHUB_TOKEN` e não cancela um lançamento em andamento. Com `cancel-in-progress: false`, o GitHub mantém só um run pendente por grupo: com vários pushes seguidos na `main`, o do meio pode ser descartado e ficar sem tag e sem release. As notas do release seguinte cobrem os PRs dele, e o deploy na Vercel não é afetado. Ele é idempotente: se o commit já tem uma tag `v*`, reaproveita a tag; se o release dela já existe, não faz nada. O cálculo da tag fica em `scripts/release-tag-checks.mjs`, testado em `src/ci/releaseTag.test.ts`.

### Notas geradas dos PRs

O release sai com `gh release create <tag> --generate-notes --verify-tag --latest`, sem artefato. As notas listam os PRs mesclados entre a tag anterior e a nova. Por isso o PR `dev` → `main` entra por merge commit: os commits da `dev` chegam à `main` com o número do PR, e as notas mostram os PRs reais (#185, #187...) em vez de um único PR de lançamento.

Ponto de partida das notas: sem indicação, o GitHub compara com o release anterior. O workflow passa `--notes-start-tag` com a tag `v*` mais próxima antes do commit (`git describe --tags --abbrev=0 --match 'v*' "<tag>^"`), então as notas começam na tag anterior mesmo que ela não tenha release. Sem nenhuma tag anterior, o GitHub lista todos os PRs desde o começo do repositório.

### Primeira tag, à mão

Para o primeiro release não listar o histórico inteiro, crie antes do primeiro merge `dev` → `main` uma tag no commit da `main` anterior a esse merge, só com o ok do Paulo:

```sh
git switch main
git pull
git tag v2026.12.02 <commit-anterior-ao-primeiro-dev-main>
git push origin v2026.12.02
```

O primeiro release automático parte dessa tag. Se o merge sair no mesmo dia da tag manual, o workflow cria `v2026.12.02.2`.

### Onde ver e como voltar

- Versões e notas: aba **Releases** do repositório no GitHub.
- Voltar uma versão: Instant Rollback da Vercel para o deploy anterior e `git revert -m 1 <merge>` na `main` (seção Rollback).
- Não há `CHANGELOG.md`, de propósito: as notas saem dos PRs em cada release, e um arquivo à mão duplicaria isso e ficaria desatualizado.

### O que o CI confere em cada PR e push

- `Lint & Format Check`: `npm run lint` (Biome), `npm run type-check` e `npm test`.
- `Build Test`: `npm ci --omit=dev`, `npm run build` (com o cache de `.next/cache`), depois sobe `next start` na porta 3000, espera responder (até 60 s) e roda `npm run smoke`. O servidor é encerrado pelo PID ao fim do passo, passe ou falhe o smoke.
- `Security Analysis`: `npm audit --audit-level=moderate`.
- `Dependency Review` (workflow próprio): barra dependência nova com vulnerabilidade a partir de moderada.
- O Node vem do `.nvmrc` (24), o mesmo do `engines` do `package.json`. Que a Vercel use o `engines` em vez da versão do painel: a conferir no painel (não verificado).

### O que o smoke confere

`npm run smoke` (`scripts/smoke.mjs`) pede as rotas a `SMOKE_BASE` (padrão `http://localhost:3000`) sem seguir redirecionamento e com limite de 15 s por pedido ("tempo esgotado em <rota>"):

- `/` redireciona para `/en`; `/pt/lab` e `/pt/escrita` respondem 308 para `/pt/journal`.
- `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` e `/pt/journal/feed.xml` respondem 200 com o tipo certo.
- O sitemap lista as páginas da navegação nos dois idiomas, e cada URL do sitemap responde 200 na base informada.
- `/pt/nao-existe`, `/manifest.json` e `/icons/aws.svg` respondem 404.

A saída lista cada checagem com `ok` ou `FALHA` e o motivo, e o código de saída é 1 se alguma falhar.

## Variáveis de ambiente

| Variável               | Quem define                  | O que faz                                                                                                                                                                                                                     |
| ---------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | opcional, projeto ou máquina | Sobrescreve a URL do site (canonical, sitemap, Open Graph, RSS). Se definida, vence sempre.                                                                                                                                   |
| `VERCEL_ENV`           | Vercel (variável do sistema) | `production`, `preview` ou `development`. Em `production` a URL do site é sempre `PRODUCTION_URL` (`https://paulocampos.dev.br`, em `src/utils/siteUrl.ts`); também liga o aviso de conteúdo de exemplo no build de produção. |
| `VERCEL_URL`           | Vercel (variável do sistema) | Host do deploy. Em preview e development a URL vira `https://<valor>` (`http://` se o valor começa com `localhost`).                                                                                                          |
| `CONTENT_FINAL`        | opcional, projeto ou máquina | Com `1` ou `true`, o build para se houver conteúdo de exemplo (ver "Trava de conteúdo de exemplo").                                                                                                                           |
| `SMOKE_BASE`           | quem roda o smoke            | Base do `npm run smoke`. Padrão `http://localhost:3000`.                                                                                                                                                                      |

Sem nenhuma delas, fora da Vercel, a URL do site é `http://localhost:3000`. A barra final de qualquer valor é removida. `VERCEL_PROJECT_PRODUCTION_URL` não é lida de propósito: ela pode ser um `*.vercel.app`, e o build congelaria canonical, sitemap, Open Graph e RSS nesse endereço.

### Trava de conteúdo de exemplo

O `prebuild` roda `scripts/verificar-conteudo.mjs`, que varre `src/content`, `content` e `src/messages` (sem testes nem fixtures) em dois níveis. Em todo arquivo contam os marcadores conhecidos (`[N]`, `[TODO]`, `[AAAA]`, `[MÉTRICA]`, `[METRIC]`, `[PLACEHOLDER]`, `[Current company]`, `[Empresa…]`, `[Company…]`) e qualquer rótulo em maiúsculas entre colchetes (3 a 20 letras). Nos arquivos de dados (`src/content/data/**` e os JSON de `src/messages/**`), conta também qualquer trecho entre colchetes de 1 a 30 caracteres dentro de uma string, menos link markdown (`[texto](url)`) e nota numérica (`[1]`). Nos MDX de `content/**` só vale o primeiro nível, porque colchetes livres são comuns em texto. Ele só roda no build de produção da Vercel (`VERCEL_ENV=production`) ou quando `CONTENT_FINAL` está ligado; fora disso não imprime nada. Sem `CONTENT_FINAL`, lista os marcadores por arquivo e o build segue; com `CONTENT_FINAL=1`, termina com código 1 e o build para. Para conferir na máquina: `CONTENT_FINAL=1 npm run prebuild`.

## Checklist da virada

- [ ] O domínio `paulocampos.dev.br` já aponta para o projeto na Vercel.
- [ ] O CI da `dev` está verde e o preview da `dev` foi conferido.
- [ ] PR `dev` → `main` mesclado por merge commit; o deploy de produção saiu da `main` e está `Ready` no painel.
- [ ] Opcional: ligar `CONTENT_FINAL=1` no ambiente de produção para o build barrar conteúdo de exemplo esquecido.
- [ ] Smoke contra o domínio: `SMOKE_BASE=https://paulocampos.dev.br npm run smoke`.
- [ ] Cabeçalhos: `curl -I https://paulocampos.dev.br/en` (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Permissions-Policy`).
- [ ] Sitemap: `curl -s https://paulocampos.dev.br/sitemap.xml` com URLs em `https://paulocampos.dev.br`, não em `*.vercel.app`.
- [ ] Robots: `curl -s https://paulocampos.dev.br/robots.txt` aponta para o sitemap do domínio.
- [ ] Manifest: `curl -sI https://paulocampos.dev.br/manifest.webmanifest` responde 200 com `application/manifest+json`.
- [ ] `www`: `curl -sI https://www.paulocampos.dev.br` responde 308 (permanente) para o apex.
- [ ] Preview de compartilhamento: `docs/seo-preview.md`.

## Rollback

### Instant Rollback da Vercel (primeiro recurso)

1. Painel da Vercel, projeto, aba **Deployments**.
2. Achar o deploy de produção anterior que estava bom.
3. Menu do deploy, **Promote** (ou **Instant Rollback**), e confirmar.

Volta em segundos, sem build novo. A `main` continua com o código ruim, então o passo seguinte é corrigir ou reverter no git antes do próximo merge.

Depois de um Instant Rollback, a Vercel pode deixar de atribuir automaticamente os novos deploys de produção ao domínio (a conferir no painel, não verificado). Depois de corrigir, promova o novo deploy (**Promote**) ou desfaça o rollback no painel, e confira que o domínio aponta para ele.

### Reverter o merge na `main`

Como o PR `dev` → `main` entra por merge commit, reverta o merge inteiro escolhendo o primeiro pai:

```sh
git switch main
git pull
git revert -m 1 <hash-do-merge>
```

O revert vai por PR para a `main`, com título convencional (`revert: ...`). Depois leve o mesmo revert para a `dev` (ou a correção), para as duas não divergirem; para relançar o que foi revertido, reverta o revert.

## Limitações

- Os testes do `release.yml` (`src/ci/workflows.test.ts`) leem o texto do workflow: conferem gatilho, permissões, flags e a ordem dos comandos, mas não executam o shell contra o GitHub. Só o cálculo da tag (`scripts/release-tag-checks.mjs`) é testado de verdade. A primeira execução real do workflow será observada na aba Actions.
- O que este documento diz sobre o painel da Vercel e as configurações do GitHub vem de checklist, não de leitura do painel, salvo onde há data de checagem.

## Proteção de branch recomendada

Lista para aplicar só com o ok do Paulo; nada aqui foi aplicado.

Para `dev` e `main`:

- [ ] Exigir PR antes do merge, sem revisão obrigatória (o repositório tem um só mantenedor).
- [ ] Checks obrigatórios: `Lint & Format Check` (lint-and-format), `Build Test` (build-test), `Security Analysis` (security), `Dependency Review` e CodeQL (o nome do check depende de como o CodeQL está ligado; conferir no último PR).
- [ ] Exigir branch atualizada antes do merge.
- [ ] Commit assinado: estava ligado na checagem pela API do GitHub em 2026-12-02; conferir e manter.
- [ ] Bloquear force push e exclusão da branch.

Só na `main`:

- [ ] Não exigir histórico linear, porque o PR `dev` → `main` entra por merge commit.

No repositório:

- [ ] Permitir merge commit (além do squash), com a mensagem padrão do merge commit sendo o título do PR, para o histórico da `main` seguir Conventional Commits.
- [ ] Se houver regra protegendo tags `v*`, permitir que o GitHub Actions crie a tag; senão o workflow `Release` falha no `git push` da tag.

## O que conferir no painel da Vercel

- [ ] **Production Branch** = `main`.
- [ ] **Node.js Version**: o repositório declara `engines` `24.x`. Que ele vença a versão escolhida no painel é a conferir no painel (não verificado).
- [ ] A conferir no painel (não verificado): **System Environment Variables** expostas (opção "Automatically expose System Environment Variables"), para `VERCEL_ENV` e `VERCEL_URL` chegarem ao build. Sem `VERCEL_ENV`, o build de produção usaria `http://localhost:3000` como URL do site (a não ser que `NEXT_PUBLIC_SITE_URL` esteja definida) e o aviso de conteúdo de exemplo não rodaria. Que `VERCEL_ENV` chegue ao `prebuild` e ao `next build` também é a conferir no primeiro build de produção (o aviso do `verificar-conteudo` no log do build é o sinal).
- [ ] `NEXT_PUBLIC_SITE_URL`: opcional, só para sobrescrever a URL calculada. Se existir uma antiga no painel, conferir se ainda é desejada, porque ela vence a regra por ambiente.
- [ ] `CONTENT_FINAL`: opcional, só em Production, quando o conteúdo estiver final.
- [ ] Domínios: `www.paulocampos.dev.br` redirecionando para o apex com redirecionamento permanente (308). Respondia 307 no `curl -I` de 2026-12-02; a conferir no painel.
- [ ] Install Command e Build Command vêm do `vercel.json` (`npm ci` e `npm run build`); conferir que o painel não sobrescreve.
