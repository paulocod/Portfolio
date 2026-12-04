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

O workflow `.github/workflows/release.yml` roda em push na `main` e por disparo manual (`workflow_dispatch`, para refazer). É o único workflow com `contents: write`, usa só o `GITHUB_TOKEN` e não cancela um lançamento em andamento. Com `cancel-in-progress: false`, o GitHub mantém só um run pendente por grupo: com vários pushes seguidos na `main`, o do meio pode ser descartado e ficar sem tag e sem release. As notas do release seguinte cobrem os PRs dele, e o deploy na Vercel não é afetado. Ele é idempotente: se o commit já tem uma tag `v*`, reaproveita a tag; se o release dela já existe, não faz nada. O cálculo da tag fica no passo `Tag the commit` do próprio workflow, testado em `src/repo/releaseTag.test.ts`.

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

- `Lint & Format Check`: `npm run lint` (Biome), `npm run type-check` e `npm test`. O Biome não verifica Markdown (`!!**/*.md` em `biome.json`, decisão do Paulo em 2026-12-03, #244): o portão de produção não deve travar por alinhamento de tabela em documentação, e a revisão cobre os `.md`. O `src/repo/biomeMarkdown.test.ts` trava isso e confirma que código mal formatado continua falhando.
- `Build Test`: `npm ci --omit=dev`, `npm run build` (com o cache de `.next/cache`), depois sobe `next start` na porta 3000, espera responder (até 60 s) e roda `npm run smoke`. Com o servidor local, o smoke também lê `.next/prerender-manifest.json` e falha se uma página do sitemap deixar de ser pré-renderizada (home, sobre, experiência, contato, artigos e projetos); as listas `/journal` e `/projetos` ficam de fora enquanto leem `searchParams` (#257). As 404 (`/fr`, rota desconhecida) precisam vir com a página do site e `x-robots-tag: noindex`. O servidor é encerrado pelo PID ao fim do passo, passe ou falhe o smoke.
- `Security Analysis`: `npm audit --audit-level=moderate`.
- `Dependency Review` (workflow próprio): barra dependência nova com vulnerabilidade a partir de moderada.
- O Node vem do `engines` do `package.json` (24.x), que o CI lê em cada `setup-node`. Que a Vercel use o `engines` em vez da versão do painel: a conferir no painel (não verificado).

### O que o smoke confere

`npm run smoke` (`scripts/smoke.mjs`) pede as rotas a `SMOKE_BASE` (padrão `http://localhost:3000`) sem seguir redirecionamento e com limite de 15 s por pedido ("tempo esgotado em <rota>"):

- `/` redireciona para `/en`.
- `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` e `/pt/journal/feed.xml` respondem 200 com o tipo certo.
- O sitemap lista as páginas da navegação nos dois idiomas, e cada URL do sitemap responde 200 na base informada.
- `/pt/nao-existe`, `/manifest.json` e `/icons/aws.svg` respondem 404.

A saída lista cada checagem com `ok` ou `FALHA` e o motivo, e o código de saída é 1 se alguma falhar.

## Variáveis de ambiente

| Variável               | Quem define                  | O que faz                                                                                                                                                    |
| ---------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | opcional, projeto ou máquina | Sobrescreve a URL do site (canonical, sitemap, Open Graph, RSS). Se definida, vence sempre.                                                                  |
| `VERCEL_ENV`           | Vercel (variável do sistema) | `production`, `preview` ou `development`. Em `production` a URL do site é sempre `PRODUCTION_URL` (`https://paulocampos.dev.br`, em `src/utils/siteUrl.ts`). |
| `VERCEL_URL`           | Vercel (variável do sistema) | Host do deploy. Em preview e development a URL vira `https://<valor>` (`http://` se o valor começa com `localhost`).                                         |
| `SMOKE_BASE`           | quem roda o smoke            | Base do `npm run smoke`. Padrão `http://localhost:3000`.                                                                                                     |

Sem nenhuma delas, fora da Vercel, a URL do site é `http://localhost:3000`. A barra final de qualquer valor é removida. `VERCEL_PROJECT_PRODUCTION_URL` não é lida de propósito: ela pode ser um `*.vercel.app`, e o build congelaria canonical, sitemap, Open Graph e RSS nesse endereço.

## Checklist da virada

- [ ] O domínio `paulocampos.dev.br` já aponta para o projeto na Vercel.
- [ ] O CI da `dev` está verde e o preview da `dev` foi conferido.
- [ ] PR `dev` → `main` mesclado por merge commit; o deploy de produção saiu da `main` e está `Ready` no painel.
- [ ] Smoke contra o domínio: `SMOKE_BASE=https://paulocampos.dev.br npm run smoke`.
- [ ] Cabeçalhos: `curl -I https://paulocampos.dev.br/en` (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Permissions-Policy`).
- [ ] Sitemap: `curl -s https://paulocampos.dev.br/sitemap.xml` com URLs em `https://paulocampos.dev.br`, não em `*.vercel.app`.
- [ ] Robots: `curl -s https://paulocampos.dev.br/robots.txt` aponta para o sitemap do domínio.
- [ ] Manifest: `curl -sI https://paulocampos.dev.br/manifest.webmanifest` responde 200 com `application/manifest+json`.
- [ ] Preview de compartilhamento: `docs/seo-preview.md`.

## Rollback

### Instant Rollback da Vercel (primeiro recurso)

Antes da virada, o deploy de produção bom é `dpl_13dRw9dMmuNdJkv2Ysqy3WNa2ona` (commit `ad68615`, site antigo), marcado como candidato a rollback em 2026-12-02. O projeto na Vercel se chama `portfolio-dev`.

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

- Os testes do `release.yml` (`src/repo/workflows.test.ts`) leem o texto do workflow: conferem gatilho, permissões, flags e a ordem dos comandos, mas não executam o shell contra o GitHub. Só o passo que calcula a tag é executado de verdade, em `src/repo/releaseTag.test.ts`, num repositório git temporário com um `origin` local. A primeira execução real do workflow será observada na aba Actions.
- O que este documento diz sobre o painel da Vercel e as configurações do GitHub vem de checklist, não de leitura do painel, salvo onde há data de checagem.

## Proteção de branch

Aplicada em 2026-12-03 na `main` e na `dev` e conferida pela API do GitHub (REST e GraphQL):

- PR antes do merge, sem revisão obrigatória (o repositório tem um só mantenedor).
- Checks obrigatórios: `Lint & Format Check` (lint-and-format), `Build Test` (build-test) e `Security Analysis` (security), com branch atualizada antes do merge (`strict`).
- Commits assinados exigidos.
- Force push bloqueado para todos, inclusive para o dono: a lista de quem podia burlar o bloqueio foi esvaziada. Exclusão da branch bloqueada.
- Histórico linear só na `dev`. Na `main` não, porque o PR `dev` → `main` entra por merge commit.
- `enforce_admins` desligado: o dono ainda consegue contornar um check que quebre. É o escape deliberado.

Fora dos checks obrigatórios, de propósito: `Dependency Review`, que só roda em PR e deixaria um push esperando um check que não existe, e o CodeQL, cujo nome do check depende de como ele está ligado. Os dois seguem rodando e aparecendo no PR.

O merge commit na `main` é convenção, não regra imposta: o GitHub só restringe o método de merge por repositório, e proibir o squash na `dev` desfaria o fluxo atual (PRs por squash na `dev`, `dev` → `main` por merge commit). Quem abrir o PR `dev` → `main` precisa escolher "Create a merge commit".

Se um check obrigatório falhar por causa do registro npm e não do código, reexecutar o job falho resolve. O passo de assinaturas já tenta 3 vezes.

No repositório, conferido pela API em 2026-12-03:

- Merge commit, squash e rebase estão permitidos, e o título padrão do merge commit e do squash é o título do PR, para o histórico seguir Conventional Commits.
- O ruleset `Protected Tags` (todas as tags, sem exceção de quem burla) bloqueia apagar, mover, atualizar e exige assinatura, mas não bloqueia criar. O workflow `Release` continua criando a tag: os últimos cinco releases passaram com essa regra ativa.

## Pinagem das actions

Os workflows referenciam as actions por tag (`actions/checkout@v7`, `actions/setup-node@v6`, `actions/cache@v6`, `actions/dependency-review-action@v5`). Todas são de `actions/*`, do próprio GitHub, e a documentação do GitHub aceita tag quando se confia no autor. O Dependabot atualiza as actions uma vez por mês, com espera de 7 dias para versão nova.

Decisão: tag de versão (`@v7`, `@v6.1`, `@v6.1.2`) é aceita enquanto a action for de `actions/*`. Action de qualquer outro dono, inclusive `github/*`, entra fixada por SHA completo de 40 caracteres (`dono/acao@<sha>`), porque tag e branch podem ser movidos pelo dono sem aviso. Imagem `docker://` só com digest (`@sha256:` e 64 caracteres). O `src/repo/actionPins.test.ts` lê os arquivos de `.github/workflows/` e reprova o resto: `actions/*` por branch, terceiro por tag ou branch, SHA abreviado e imagem por tag. Actions locais (`./`) ficam de fora. Ainda não é lido o `runs.steps` de action composta em `.github/actions/`, que hoje não existe: ao criar a primeira, estender o teste.

## Portão de produção na Vercel

Os Deployment Checks do projeto `portfolio-dev` estão **desativados**, de propósito (estado informado pelo Paulo em 2026-12-03; o MCP da Vercel não lê essa configuração). O motivo da issue #245: o commit `ba89e27` foi promovido ao domínio com o job `Lint & Format Check` vermelho, mas ele entrou por push direto na `main`, antes da proteção de branch.

O que cobre hoje o mesmo risco é a proteção de branch (seção acima): a `main` não aceita PR com `Lint & Format Check`, `Build Test` ou `Security Analysis` vermelhos, e não aceita force push. O que sobra descoberto é o push direto de um admin, porque `enforce_admins` está desligado.

Por que não ligar o recurso: o painel (Deployment Checks, "Connect GitHub Actions") não listou os jobs do Actions ao buscar pelo SHA `488b792`, apesar de os check runs existirem no commit com os nomes certos. A Vercel só aceita checks que o workflow avisa a ela com `vercel/repository-dispatch/actions/status@v1`, que a própria tela descreve para workflows disparados por `repository_dispatch`. O `ci.yml` roda em `push` e `pull_request`; ligar o portão exigiria um workflow novo que roda lint e build de novo a cada deployment. Não foi montado nem testado.

Reabrir a decisão se houver um novo push direto na `main` com CI vermelho.

Se um dia os Deployment Checks forem ligados, o deployment ainda é criado e só a promoção do domínio de produção fica retida; a saída de emergência descrita na documentação da Vercel é o **Force Promote** do painel, que promove o deployment mesmo com check falhando. Não foi testado aqui. Hoje, sem checks, o **Promote** e o Instant Rollback da seção Rollback bastam.

## O que conferir no painel da Vercel

- [ ] **Production Branch** = `main`. Os deploys de produção existentes saem da `main`; a configuração em si não foi lida.
- [x] **Node.js Version** = `24.x` no projeto `portfolio-dev`, conferido pelo MCP da Vercel em 2026-12-02 (estava `22.x`).
- [ ] A conferir no painel (não verificado): **System Environment Variables** expostas (opção "Automatically expose System Environment Variables"), para `VERCEL_ENV` e `VERCEL_URL` chegarem ao build. Sem `VERCEL_ENV`, o build de produção usaria `http://localhost:3000` como URL do site (a não ser que `NEXT_PUBLIC_SITE_URL` esteja definida). Que `VERCEL_ENV` chegue ao `next build` também é a conferir no primeiro build de produção.
- [x] `NEXT_PUBLIC_SITE_URL` em Production vale `https://paulocampos.dev.br`, conferido em 2026-12-02. Ela vence a regra por ambiente; se o domínio mudar, atualizar aqui e no painel.
- [x] Domínios: só o apex `paulocampos.dev.br` está no projeto, verificado (2026-12-02). Não há `www`, de propósito: sem registro DNS para ele e sem redirecionamento.
- [ ] Install Command e Build Command vêm do `vercel.json` (`npm ci` e `npm run build`); conferir que o painel não sobrescreve.
