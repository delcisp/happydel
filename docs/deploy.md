# Publicação

**Nada está publicado.** Não existe site nem serviço criado. A publicação acontece na Etapa 9 e depende da autorização da Delciane. Os arquivos `wrangler.jsonc` e `public/_headers` só guardam a configuração para esse dia.

Em 23/12/2026 a Delciane trocou o Render pelo Cloudflare.

## Como vai funcionar

O jogo será um **site estático** no Cloudflare, no serviço Workers com arquivos estáticos: o Cloudflare gera a pasta `dist` e entrega esses arquivos a quem abrir o endereço. Não há código de servidor nem banco de dados.

Segundo o Cloudflare, os acessos a arquivos estáticos são gratuitos e sem limite. No plano gratuito, cada versão pode ter até 20.000 arquivos, com até 25 MiB cada. O tempo de geração tem limites próprios: confira antes de publicar.

## Antes de publicar

- [ ] Etapa 8 (qualidade) aprovada
- [ ] Autorização da Delciane para publicar
- [ ] Conferência jurídica de [juridico.md](juridico.md) completa
- [ ] E-mail do aviso de privacidade criado pela Delciane e testado
- [ ] Web Analytics e Bot Fight Mode desligados no Cloudflare: o aviso de privacidade diz que não há coleta nem cookies
- [ ] Projeto em um repositório no GitHub
- [ ] Conta no Cloudflare, da Delciane
- [ ] Aviso de licença do Phaser (MIT) junto do jogo. O crédito do OpenStreetMap com link já está em `public/privacidade.html`
- [ ] `npm ci`, `npm test`, `npm run test:e2e` e `npm run build` sem erro

## Passo a passo da Etapa 9

Não conecte o repositório ao Cloudflare antes desta etapa: depois de conectado, cada mudança na `main` publica uma versão.

1. No painel do Cloudflare, em **Workers**, crie um projeto a partir do repositório `happydel` do GitHub. O nome precisa ser `happydel`, igual ao do `wrangler.jsonc`.
2. Preencha:
   - Branch de produção: `main`
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. Confirme a publicação. **É este passo que coloca o jogo no ar**, em um endereço terminado em `workers.dev`.
4. Em **Settings > Build > Branch control**, deixe **Enable Preview Builds** desmarcado, para que as branches de trabalho não gerem endereços de teste.
5. Abra o endereço e faça a conferência.

Os nomes dos botões vêm da documentação e ainda não foram conferidos no painel.

### Conferência no ar
- O jogo abre, responde ao teclado e não mostra erro no console do navegador.
- A página (`/`) responde com `Cache-Control: public, max-age=0, must-revalidate`.
- O arquivo `/assets/index-….js` responde com `max-age=31536000, immutable`.
- O registro da geração mostra o Node do `.nvmrc`.

## Atualizar depois

Com o repositório conectado, **o merge na `main` publica a versão nova**. Como só a Delciane faz merge, nada muda no ar sem ação dela.

Se a versão nova tiver problema, volte para a versão anterior na lista de publicações do projeto, no painel do Cloudflare, e corrija em um novo PR.

## O que cada configuração faz

| Configuração | Motivo |
| --- | --- |
| `assets.directory: ./dist` | Pasta que o Cloudflare entrega ao jogador |
| Sem `main` no `wrangler.jsonc` | O projeto não tem código de servidor |
| Node 24.24.0, em `.nvmrc` | O Cloudflare lê esse arquivo. Não crie `NODE_VERSION` no painel, para não haver dois valores |
| Arquivos `.js` guardados por um ano, em `public/_headers` | O nome deles muda a cada versão, então nunca ficam velhos |
| Sem regra para a página, imagens e sons | O padrão do Cloudflare já faz o navegador conferir esses arquivos a cada visita |

Nenhuma senha é necessária no projeto. Se um dia for, ela fica no painel do Cloudflare, nunca em arquivo.

## Testar a entrega no computador

`npm run build` e depois `npx wrangler dev` abrem o jogo como o Cloudflare o entrega, sem publicar.

## Fontes

Documentação oficial do Cloudflare, consultada em 23/12/2026:
- Arquivos estáticos: <https://developers.cloudflare.com/workers/static-assets/>
- Custo: <https://developers.cloudflare.com/workers/static-assets/billing-and-limitations>
- Limites: <https://developers.cloudflare.com/workers/platform/limits>
- Cabeçalhos: <https://developers.cloudflare.com/workers/static-assets/headers/>
- Geração e publicação: <https://developers.cloudflare.com/workers/ci-cd/builds/configuration>
- Branches: <https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/>
- Versão do Node: <https://developers.cloudflare.com/workers/ci-cd/builds/build-image>
