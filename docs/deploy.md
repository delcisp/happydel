# Publicação

**Nada está publicado.** Não existe site nem serviço criado. A publicação acontece na Etapa 9 e depende da autorização da Delciane. Os arquivos `wrangler.jsonc` e `public/_headers` só guardam a configuração para esse dia.

Em 23/12/2026 a Delciane trocou o Render pelo Cloudflare.

## Como vai funcionar

O jogo será um **site estático** no Cloudflare, no serviço Workers com arquivos estáticos: o Cloudflare gera a pasta `dist` e entrega esses arquivos a quem abrir o endereço. Não há código de servidor nem banco de dados.

Segundo o Cloudflare, os acessos a arquivos estáticos são gratuitos e sem limite. O plano gratuito inclui 3.000 minutos de geração por mês, com até 20 minutos em cada uma. Cada versão pode ter até 20.000 arquivos, com até 25 MiB cada; o jogo tem 43, e o maior tem 1,6 MB.

## Antes de publicar

- [x] Etapa 8 (qualidade) aprovada
- [ ] Autorização da Delciane para publicar
- [ ] Conferência jurídica de [juridico.md](juridico.md) completa
- [ ] E-mail do aviso de privacidade criado pela Delciane e testado
- [x] Projeto em um repositório no GitHub
- [x] Avisos de licença do Phaser e do eventemitter3 junto do jogo (`licencas.txt`). O crédito do OpenStreetMap com link já está em `public/privacidade.html`
- [ ] `npm ci`, `npm test`, `npm run test:e2e` e `npm run build` sem erro

## Passo a passo para a Delciane

Comece só quando a lista acima estiver completa: **o passo 16 coloca o jogo no ar**. Não é preciso pagar nem informar cartão; se a tela pedir, pare e me avise.

Os nomes em inglês vêm da documentação do Cloudflare. Se na tela estiver diferente, não adivinhe: mande uma foto da tela.

**Criar a conta**
1. Abra <https://dash.cloudflare.com/sign-up> no computador.
2. Crie a conta com seu e-mail e uma senha que você não usa em outro lugar.
3. Abra o e-mail que o Cloudflare enviar e clique no link para confirmar.
4. Se ele pedir para adicionar um domínio (um endereço próprio), pule. Não precisa.

**Conectar o jogo**

5. No menu, clique em **Workers & Pages**.
6. Clique em **Create application**.
7. Clique em **GitHub** e entre na sua conta do GitHub, se ele pedir.
8. Quando perguntar quais projetos liberar, marque **Only select repositories** e escolha só `happydel`.
9. Clique em **Install** ou **Authorize**, o que aparecer.
10. De volta ao Cloudflare, escolha `happydel` na lista.

**Conferir os campos**

11. Nome do projeto: `happydel`, tudo em minúsculas.
12. Branch: `main`.
13. Build command: `npm run build`
14. Deploy command: `npx wrangler deploy`
15. Se aparecer **Enable Preview Builds**, deixe desmarcado. O que não está nesta lista fica como veio.

**Publicar**

16. Clique em **Save and Deploy**.
17. Espere alguns minutos, até aparecer que deu certo. Se der erro, mande uma foto da tela.
18. Copie o endereço do jogo, que termina em `workers.dev`. Ainda não divulgue.

**Ajustes depois de publicar**

19. Dentro do projeto `happydel`, abra **Settings**, **Build**, **Branch control** e deixe **Enable Preview Builds** desmarcado.
20. Volte ao menu e procure **Web Analytics**. Se `happydel` ou o endereço do jogo aparecer lá, clique em **Manage site** e escolha **Disable**. Se não aparecer, não faça nada.
21. Procure **Bot Fight Mode**. Se existir, deixe desligado. Sem endereço próprio, é provável que não apareça, e tudo bem.

**O que me mandar**

22. O endereço do jogo.
23. Uma foto da tela do projeto depois de publicar.
24. O que apareceu nos passos 20 e 21.

Nunca mande senha, código de confirmação nem chave (**API token**), nem para mim.

O meio do endereço, antes de `workers.dev`, vale para a conta toda e aparece para todo mundo. Se ele mostrar algo que você não quer público, avise antes de divulgar: dá para trocar em **Workers & Pages**, no botão **Change** ao lado de **Your subdomain**.

### Conferência no ar
- O jogo abre, responde ao teclado e não mostra erro no console do navegador.
- A página (`/`) responde com `Cache-Control: public, max-age=0, must-revalidate`.
- O arquivo `/assets/index-….js` responde com `max-age=31536000, immutable`.
- Um endereço inexistente responde 404.
- A página responde com `Content-Security-Policy`, os sons tocam e o postal (tecla P) é salvo.
- Nenhum pedido sai para outro site, e nenhum cookie é criado. Se houver `__cf_bm`, o Bot Fight Mode está ligado.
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
| `Content-Security-Policy`, em `public/_headers` | O navegador só aceita arquivos do próprio site. Barra a medição do Web Analytics se ela for ligada por engano. Um recurso novo de outro site precisa entrar nessa regra |
| `nosniff` e `no-referrer`, em `public/_headers` | O navegador respeita o tipo dos arquivos, e os links do jogo não informam de onde a pessoa veio |
| Tipo do `.tmj`, em `public/_headers` | O Cloudflare não conhece esse formato e o entregaria sem tipo |
| Sem regra de cache para a página, imagens e sons | O padrão do Cloudflare já faz o navegador conferir esses arquivos a cada visita |

Nenhuma senha é necessária no projeto. Se um dia for, ela fica no painel do Cloudflare, nunca em arquivo.

## Testar a entrega no computador

`npm run build` e depois `npx wrangler dev` abrem o jogo como o Cloudflare o entrega, sem publicar e sem login. Só assim o `public/_headers` vale: `npm run dev`, `npm run preview` e os testes automáticos não o aplicam.

## Fontes

Documentação oficial do Cloudflare, consultada em 28/12/2026:
- Arquivos estáticos: <https://developers.cloudflare.com/workers/static-assets/>
- Custo: <https://developers.cloudflare.com/workers/static-assets/billing-and-limitations>
- Limites: <https://developers.cloudflare.com/workers/platform/limits>
- Cabeçalhos: <https://developers.cloudflare.com/workers/static-assets/headers/>
- Geração e publicação: <https://developers.cloudflare.com/workers/ci-cd/builds/configuration>
- Branches: <https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/>
- Versão do Node: <https://developers.cloudflare.com/workers/ci-cd/builds/build-image>
- Conectar o GitHub: <https://developers.cloudflare.com/workers/ci-cd/builds/> e <https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/>
- Limites de geração: <https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/>
- Endereço `workers.dev`: <https://developers.cloudflare.com/workers/configuration/routing/workers-dev/>
- Web Analytics: <https://developers.cloudflare.com/web-analytics/get-started/>
- Bot Fight Mode e cookies: <https://developers.cloudflare.com/bots/get-started/bot-fight-mode/> e <https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/>
