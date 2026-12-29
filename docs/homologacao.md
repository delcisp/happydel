# Homologação

Espaço de testes do HappyDel, criado a pedido da Delciane em 29/12/2026. Aqui a próxima versão é jogada inteira, com todos os PRs juntos, antes do merge e antes de ir ao ar.

## Os três lugares do jogo

| Lugar | O que mostra | Para que serve |
| --- | --- | --- |
| Prévia | O trabalho em andamento | Ver uma novidade enquanto é feita |
| **Homologação** | A `main` mais os PRs prontos, juntos | Testar e decidir se pode entrar |
| Jogo publicado | A `main` | Quem joga. Ainda não existe (Etapa 9) |

A homologação é uma página privada, só da Delciane, separada das outras duas. Nada do que se faz nela muda o jogo. Ela não usa o Cloudflare.

## O time

| Agente | O que faz na rodada |
| --- | --- |
| `release-manager` | Monta a versão, reúne os relatos e dá o parecer |
| `qa-engineer` | Roda os testes automáticos na versão montada |
| `playtester` | Joga do começo ao fim no computador |
| `mobile-tester` | Joga só com toque, em tamanhos de celular e tablet |
| `content-checker` | Confere falas, nomes e regras com o que foi aprovado |

Nenhum deles testa código que escreveu nem corrige o que encontra.

## Uma rodada

1. **Abrir.** Com os PRs prontos, atualizar o grupo "Novidades desta rodada" em `scripts/homologacao/roteiro.json`; cada item precisa de um `id` próprio. Depois, montar a versão:
   ```
   npm run homologacao -- --rodada 1 --pr 19:etapa-9-publicacao --pr 20:laterais-teatro
   ```
   Se dois PRs não se juntarem, o comando para e diz quais arquivos. Sem `--pr`, monta só a `main`.
2. **Testar.** `qa-engineer`, `playtester`, `mobile-tester` e `content-checker` trabalham ao mesmo tempo, cada um com a sua pasta temporária. O comando apaga e refaz a versão montada: não o rode enquanto alguém testa.
3. **Dar o parecer.** Problema grave volta para quem fez o PR, e a rodada seguinte testa de novo. Problemas confirmados vão para `docs/bugs.md`.
4. **Delciane testa.** O Project Lead atualiza a página, e ela marca o roteiro, toca em "Copiar resultado" e cola na conversa.
5. **Merge.** Sempre dela, nos PRs. Se um PR mudar depois da rodada, a parte alterada é testada de novo.

### Gravidade

| Gravidade | Exemplo | A rodada |
| --- | --- | --- |
| Grave | Trava, impede de seguir, quebra uma regra inegociável ou muda uma fala aprovada | Volta |
| Média | Algo claramente errado, mas dá para continuar | Volta, ou segue se a Delciane aceitar |
| Leve | Detalhe visual | Segue, e fica anotado |

## O que o comando cria

Fica tudo em `.homologacao/`, fora do GitHub, refeito a cada vez:
- `candidata/`: cópia do projeto com os PRs juntos. Os testes no navegador rodam aqui, com `npm run test:e2e`. Na nuvem, use o Chromium que já existe lá: `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell`.
- `pagina/`: o jogo gerado, com o painel de testes por cima. É o que vai para a página privada. O painel não existe no código do jogo.
- `versao.json`: os commits exatos.

Para abrir no computador: `npx vite preview --outDir .homologacao/pagina`.

Só na página, o mapa `largo.tmj` vira `largo.json`, porque ela não entrega arquivos `.tmj`.

As marcas do roteiro ficam só no navegador de quem testa, separadas por rodada.

## Limites
- Os celulares são imitados. Som no iPhone e toque de verdade dependem do teste da Delciane.
- As regras de `public/_headers` não valem nesta página; elas são testadas com o Wrangler (ver `docs/deploy.md`).
- Quando o jogo estiver no ar, a homologação continua aqui, e as prévias do Cloudflare seguem desligadas.

## Rodadas

### Rodada 1, 29/12/2026
Versão: `main` 23f83b1 com os PRs 19 (7bd0075), 20 (a1b22ec) e 21 (3d2621a).

**Parecer: aprovada para a Delciane testar.** Nenhum problema grave no jogo.
- Testes automáticos: 367 de 367 unitários e os 115 do navegador. Um deles, o da abertura, falhou uma vez com o computador ocupado e passou ao ser repetido sozinho.
- Falas: 29 textos comparados, sem diferença. Os fatos do Marcos têm apoio nas fontes registradas.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Na fala "Tá vendo a cúpula?", a câmera se aproxima e a cúpula sai da tela | PR 21 | Leve | Aberto |
| Acentos trocados em `licencas.txt` quando o servidor não informa a codificação | PR 19 | Leve | Aberto; falta conferir no Wrangler |
| A vista do telescópio mostra o Teatro sem os pórticos novos | PR 20 | Leve | A Delciane decide |
| `ASSET_CATALOG.md`, `PROJECT_CONTEXT.md` e `docs/juridico.md` com pontos desatualizados sobre as fachadas | Documentos | Leve | Aberto |
| Toque no painel passava falas do jogo; a Del andava sozinha ao voltar | Painel de testes | Média | Corrigido e testado de novo |

Não testado: celular de verdade, som de ouvido e todas as quinas do mapa.
