# Observabilidade e erros

Registro do que o site mede, do que não mede e das decisões sobre erro e alerta. Dados lidos em 2026-12-03 pela API da Vercel (somente leitura), projeto `portfolio-dev`, plano Hobby.

## O que existe hoje

- **Smoke de 404** (`npm run smoke`): toda URL de `NOT_FOUND_PAGES` precisa responder 404 com a página do site no idioma certo e `x-robots-tag: noindex`, incluindo `/fr` e `/en/projetos/nao-existe` (#261). Contra produção: `E2E_BASE=https://paulocampos.dev.br npm run smoke`. A #197 mostrou que a Vercel já se comportou diferente do local, então a conferência em produção continua obrigatória depois de cada release.
- **Speed Insights e Analytics** carregados no layout. Os dados de campo ficam no painel da Vercel; esta página não registra números.
- **Logs de runtime**: só o que roda em função (Proxy e `/_next/image`). No plano Hobby a retenção é de 1 hora, então um erro que ninguém viu na hora some.
- **Resumo de erros** da Vercel: janela de até 7 dias.

## Erro recorrente observado

Em 7 dias de janela (até 2026-12-03), o resumo de erros de produção traz dois grupos, ambos na rota `/[locale]` e ambos do next-intl:

| Erro | Ocorrências | Usuários | Primeira | Última |
| --- | --- | --- | --- | --- |
| `INVALID_MESSAGE` | 52 | 8 | 2026-11-30 | 2026-12-02 |
| `INVALID_MESSAGE: Incorrect locale information provided` | 2 | 2 | 2026-09-01 | 2026-11-29 |

Nada depois de 2026-12-02. A causa não foi investigada: o que se sabe é só o que o resumo mostra. Se voltar, abrir issue com a URL pedida e o deployment.

## Decisões

### Captura de erro de JavaScript no navegador: não por enquanto

O site é estático e tem pouco JavaScript de cliente (tema, idioma, cargo, cópia do e-mail, vídeo, cena). Os fluxos de cliente têm teste em navegador (`e2e/`), e um serviço de captura traria dependência, script de terceiros e dado de visitante, contra o que `docs/seguranca-cabecalhos.md` já recusa para relatório de CSP.

Gatilho para rever: alguém reportar bug de cena ou de movimento que o E2E não pegou, ou o tráfego crescer a ponto de erro de cliente passar despercebido. **A confirmar pelo Paulo.**

### Alerta: hoje ninguém é avisado se o site cair ou der erro

No plano Hobby não há alerta configurado, e os logs de função duram 1 hora. Para um portfólio, a consequência é o site ficar fora do ar até alguém notar. Opções: aceitar isso; ou um monitor externo gratuito que faça `GET` na home e avise por e-mail; ou rodar o smoke contra produção depois de cada release. **Decisão do Paulo.**

### CSP sem endpoint de relatório

A CSP não tem `report-to` nem `report-uri`: um endpoint seria infra nova e receberia dado de visitante (`docs/seguranca-cabecalhos.md`). Se um dia houver, `report-to` é a opção. Até lá, `npm run csp` (`e2e/csp.spec.ts`) segue como análise, local e no CI.

## Pendente de produção

- Rodar `E2E_BASE=https://paulocampos.dev.br npm run smoke` depois da release que levar a #229 para a `main` (na data deste registro a `main` está 23 commits atrás da `dev`) e registrar a saída na #242.
- Conferir no painel da Vercel, com o domínio real, se o Speed Insights recebe dados de campo e de quais rotas.
