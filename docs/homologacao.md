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

## Navegadores

| Navegador | Como é testado |
| --- | --- |
| Chrome (Chromium) | Testes automáticos completos, computador e celular imitado |
| Firefox | `npm run homologacao:navegadores` joga da abertura até o final, com todas as missões, e volta à tela inicial |
| Safari | O mesmo comando, no WebKitGTK: o motor é da mesma família, mas não é o Safari |
| iPhone de verdade | A Delciane, com o grupo "No iPhone" do roteiro |

Firefox e motor do Safari entraram a pedido da Delciane em 29/12/2026. Na nuvem, instale os dois com `sh scripts/homologacao/instalar-navegadores.sh` e rode depois de montar a versão:
```
xvfb-run -a npm run homologacao:navegadores
```
As capturas ficam em `.homologacao/navegadores/`; olhe todas. Os testes do Playwright não rodam neles, porque os navegadores próprios dele não podem ser baixados na nuvem. Sem placa de som, o Firefox não liga o som, e o comando avisa.

## Uma rodada

1. **Abrir.** Com os PRs prontos, atualizar o grupo "Novidades desta rodada" em `scripts/homologacao/roteiro.json`; cada item precisa de um `id` próprio. Depois, montar a versão:
   ```
   npm run homologacao -- --rodada 1 --pr 19:etapa-9-publicacao --pr 20:laterais-teatro
   ```
   Se dois PRs não se juntarem, o comando para e diz quais arquivos. Sem `--pr`, monta só a `main`.
2. **Testar.** `qa-engineer`, `playtester`, `mobile-tester` e `content-checker` trabalham ao mesmo tempo, e o Project Lead roda o jogo nos outros navegadores. Cada um fica com a sua pasta temporária. O comando apaga e refaz a versão montada: não o rode enquanto alguém testa.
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
- Os agentes só imitam celulares. O teste em aparelho de verdade é da Delciane, no iPhone dela, em cada rodada.
- As regras de `public/_headers` não valem nesta página; elas são testadas com o Wrangler (ver `docs/deploy.md`).
- Quando o jogo estiver no ar, a homologação continua aqui, e as prévias do Cloudflare seguem desligadas.

## Rodadas

### Rodada 10, 30/12/2026
Versão: `main` efcca3d com o PR 35 (f3cd5e0), que já contém os PRs 30, 31, 33 e 34 e corrige o que os dez usuários acharam (BUG-38 a BUG-42).

**Parecer do Project Lead: aprovada para a Delciane testar.** Nenhum problema grave ou médio aberto.
- Defeitos da rodada 9 repetidos com os mesmos roteiros: nenhum voltou. Em sete falhas de rede o jogo avisa em português, e em todas "Tentar de novo" abriu o jogo quando a rede voltou.
- O iPad em tela dividida joga em pé (590x820 e 410x1180), e celulares em pé continuam vendo "Vire o celular".
- Testes automáticos: 397 de 397 unitários e os 63 de telas, toque, foto e privacidade. O resto do navegador não foi repetido por nós; o autor relata que passou.
- Firefox e motor do Safari: partida inteira pelo teclado, sem erro. O som no Firefox não foi conferido.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Com o aviso de tela parada, a tecla E ainda passa a fala que não se vê | PR 35 | Leve | Aberto |
| "Oi!" dos amigos sai pelo alto da tela na subida da rua | `main` | Leve | Aberto |

Para a Delciane decidir: os textos novos dos avisos. O botão "Tentar de novo" não foi conferido dentro da página de homologação publicada, só na cópia local dela. O postal não responde com a foto aberta de propósito.

### Rodada 9, 30/12/2026
Versão: `main` efcca3d com os PRs 30 (d638d20), 31 (8d1709c), 33 (1884ac0) e 34 (ce0d92e). Antes dela, a pedido da Delciane, dez agentes jogaram a rodada 8 como usuários, tentando quebrar o jogo. O PR 34 corrige os dois primeiros achados deles.

**Parecer do Project Lead: aprovada para a Delciane testar.** Falta resolver o carregamento em internet ruim antes de publicar o jogo.
- Os dez papéis: apressada, distraída, criança, do contra, cantos do mapa, teclado atrapalhado, internet ruim, aparelhos diferentes, toques perdidos e jogos dentro do jogo.
- Não quebrou: missões em outra ordem, três partidas seguidas, 40 minutos simulados com a Del parada (sem acúmulo de memória), telas de 568x320 a 4K e de 90 a 240 Hz, dança a 8 quadros por segundo.
- Testes automáticos na rodada 9: 397 de 397 unitários e os 42 de toque, som, final e conversa. O resto do navegador não foi repetido por nós.
- Firefox e motor do Safari: partida inteira pelo teclado, sem erro. O som no Firefox não foi conferido.
- Os cenários de dois dedos da rodada 8 foram refeitos, porque o roteiro soltava o dedo errado. A conclusão é a mesma, com um achado leve a mais.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Com o fim de um toque perdido, ou um polegar parado na tela, a conversa, o convite e o "Jogar" param de aceitar toques | `main` | Grave | Corrigido no PR 34 e testado de novo |
| Pinça na faixa escura amplia a página e esconde os botões | `main` | Média | Corrigido no PR 34 e testado de novo |
| Arquivo que não responde, ou código do jogo que falha, deixa a tela azul sem aviso; não há "Carregando" nem "Tentar de novo" | `main` | Grave em rede ruim | Aberto |
| Se o navegador perde o WebGL, a tela fica azul e o jogo segue por trás | `main` | Média | Aberto |
| iPad em tela dividida fica preso em "Vire o celular" | `main` | Média | Aberto |
| Um segundo dedo no direcional, ao sair, para a Del | PR 33 | Leve | Aberto |
| Botão direito do mouse escolhe a resposta da Momo; as respostas são baixas para o dedo em tela pequena | `main` | Leve | Aberto |
| "P" em rajada às vezes faz o clarão e não salva o postal; com a foto aberta, o postal não responde | `main` e PR 30 | Leve | Aberto |
| Dois "E" no telescópio por toque; "Oi!" dos amigos sai pelo alto da tela | `main` | Leve | Aberto |

Impressões, para a Delciane decidir: o público pergunta "O Marcos te contou do Teatro?" a quem ainda não falou com ele; fechar o telescópio depressa não conta a missão e nada avisa; errar cem luzes na dança não traz ajuda; recarregar a página perde o progresso.

Tudo com aparelhos imitados no Chromium. O iPhone de verdade é a Delciane que testa.

### Rodada 8, 29/12/2026
Versão: `main` efcca3d com os PRs 30 (d638d20), 31 (8d1709c) e 33 (1884ac0). O PR 33 corrige o BUG-35: na rodada 7, jogando no iPhone, a Delciane viu a Del parar de andar depois da conversa com o Marcos. Rodada curta, feita pelo Project Lead.

**Parecer do Project Lead: aprovada para a Delciane testar.** A correção vale para a causa provável; só o iPhone confirma.
- Dez jeitos de usar o direcional, na versão antiga e na nova, com toque simulado no Chromium: soltar durante e depois da conversa, fechar a conversa em cima dele, abrir e fechar o "Roteiro" com o dedo nele, virar o celular, toque cancelado, dois dedos e fim do toque perdido.
- Só o fim do toque perdido prendeu a Del, e só na versão antiga. Na nova, um toque novo a solta; até lá ela segue andando. Os outros nove funcionaram nas duas, então não se sabe o que fez o iPhone perder o aviso.
- Testes automáticos: 397 de 397 unitários e os 33 de toque, foto, dança e conversa. O resto do navegador não foi repetido.
- Firefox e motor do Safari: partida inteira pelo teclado, sem erro. O motor do Safari em Linux não aceita toque simulado, então o direcional não foi testado nele.

### Rodada 7, 29/12/2026
Versão: `main` efcca3d com os PRs 30 (d638d20, missão da foto) e 31 (8d1709c, som na última fala do Marcos). Rodada curta, só com a parte que mudou, feita pelo Project Lead.

**Parecer do Project Lead: aprovada para a Delciane testar.** Nenhum problema grave ou médio.
- Testes automáticos: 397 de 397 unitários e os 41 de som, conversa, vista e dança. O resto do navegador não foi repetido.
- Som no mapa original, pelos volumes do jogo: na sétima fala o show vai de 0,05 a 0,30 e o violino, de 0,25 a 0,08. Fechar com E ou Esc dá no mesmo. Descendo para a praça ou indo ao show, volta ao normal sem salto.
- Firefox e motor do Safari: partida inteira, sem erro. O som no Firefox não foi conferido.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Quem ouve o Marcos e vai direto ao telescópio ouve ali o show mais alto que o violino; o normal é o contrário | PR 31 | Leve | Aberto; fora da ordem das missões |

Ninguém ouviu de ouvido: os números são do jogo, e o ajuste fino é da Delciane.

### Rodada 6, 29/12/2026
Versão: `main` a2fbccd com os PRs 29 (8c03aba, falas novas) e 30 (missão da foto). O time testou o PR 30 em 81d1874, achou um defeito grave, e a correção (d638d20) foi testada de novo.

**Parecer do Project Lead: aprovada para a Delciane testar.** Nenhum problema grave ou médio em aberto.
- Em 81d1874: 396 de 396 unitários e 130 dos 131 do navegador. O da abertura falhou na suíte e passou sozinho, como em outras rodadas.
- Em d638d20: 396 de 396 unitários e os 33 de foto, conversa, figurantes, toque e final. O resto do navegador não foi repetido.
- Firefox e motor do Safari, em d638d20: partida inteira no mapa original, com todas as missões, sem erro.
- Falas e dicas iguais às de `GAME_DESIGN.md`. A foto de exemplo usa só desenhos do jogo.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Em tela de 144 Hz ou mais, a Del parava antes do lugar marcado e a missão travava | PR 30 | Grave | Corrigido; testado com 60, 120, 144, 165 e 240 Hz simulados |
| O par de quem sai para tirar a foto continuava posando para ninguém | PR 30 | Leve | Corrigido, segundo quem fez; não conferido em captura |
| A tecla E cobria o rosto da Del ao buscar a foto, e aparecia repetida no toque | PR 30 | Leve | Corrigido, segundo quem fez; não conferido em captura |
| Quem aceita tirar a foto atravessa a Del se ela pediu por baixo | PR 30 | Leve | Aberto |
| O teste da abertura (`opening.spec.ts:87`) ainda falha às vezes na suíte | `main` | Leve | Aberto |

Impressões, para a Delciane decidir: quem passeia não aceita tirar a foto, sem explicação; depois da foto, os amigos repetem falas de chegada, como "Que bom te ver por aqui!".

### Rodada 5, 29/12/2026
Versão: `main` a2fbccd com o PR 29 (8c03aba, falas novas do Marcos e do público). No jogo, só os textos mudaram.

**Parecer do Project Lead: aprovada para a Delciane testar.** Nenhum problema encontrado.
- Testes automáticos: 385 de 385 unitários e os 30 de conversa, missões, dança e final. O resto do navegador não foi repetido.
- Falas e dicas iguais às de `GAME_DESIGN.md`. As 11 novas ou mantidas cabem na caixa em 667x375, conferidas em captura.
- Firefox e motor do Safari: jogo inteiro, com as sete falas do Marcos, sem erro.

### Rodada 4, 29/12/2026
Versão: `main` 963aa8c com o PR 28 (missão do show). O time testou o commit f6f315c, achou um defeito grave, e a correção (f016e25) foi testada de novo.

**Parecer do Project Lead: aprovada para a Delciane testar.** Nenhum problema grave ou médio em aberto no jogo.
- Em f6f315c: 385 de 385 unitários e 125 dos 126 do navegador. A falha era do próprio teste do final, que perdia o lugar da dança.
- Em f016e25: 385 de 385 unitários e os 21 de dança, final e som. O resto do navegador não foi repetido.
- Firefox e motor do Safari, em f016e25: jogo inteiro, com a dança, sem erro.
- As falas do público estão iguais às aprovadas. As luzes chegam a até 19 ms da batida.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Quando o navegador não liga o som, as luzes não apareciam e a missão não terminava | PR 28 | Grave | Corrigido e testado no Firefox |
| Esc na fala do público perdia a sequência feita | PR 28 | Leve | Corrigido; coberto pelo teste novo |
| No fim da música, as luzes paravam uns 2,6 s (visto só no código) | PR 28 | Leve | Corrigido, segundo quem fez; não conferido no jogo |
| No toque, a aba "Roteiro" roubava toques do lado esquerdo na dança | Painel de testes | Média | Corrigido e testado |
| Entrando por baixo, a instrução cobre a cabeça do baterista até o primeiro acerto | PR 28 | Leve | Aberto |

Impressões, para a Delciane decidir: quem dança antes de ouvir o Marcos precisa dançar de novo; apertar sempre o mesmo lado também conclui; o erro quase não aparece na tela.

### Rodada 3, 29/12/2026
Versão: `main` 6f8c202 com os PRs 25 (884ebd4, final com o carro) e 26 (8097640, som no iPhone silencioso).

**Parecer do Project Lead: aprovada para a Delciane testar.** Nenhum problema grave ou médio. O PR 26 depende do iPhone dela.
- Testes automáticos com o PR 25: 378 de 378 unitários e os 121 do navegador. O da abertura falhou com o computador ocupado e passou sozinho. Com o PR 26 junto, foram repetidos os unitários e os 25 de toque, som e final: todos passaram.
- Firefox e motor do Safari: jogo inteiro até o final, sem erro.
- Falas: 31 textos comparados, sem diferença.
- Som: com um iPhone imitado que ignora o pedido, o arquivo de silêncio toca dentro da página de homologação.
- Corrigidos desde a rodada 2: a cúpula para quem chega por baixo, o toque no aviso "Vire o celular" e os documentos da câmera do Marcos.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Figurantes, banda e violinista param por 0,4 s enquanto a tela escurece para o final (visto só no código) | PR 25 | Leve | Aberto |
| Ao fechar a conversa do Marcos, com a câmera de volta, o alto da cúpula fica cortado e a dica cobre parte dela | Não comparado com a `main` | Leve | Aberto |
| `audio.md` e `abertura.md` citam arquivos que mudaram de lugar | PR 25 | Leve | Aberto |

Impressões, para a Delciane decidir: a dica "Volte para a Rua 10 de Julho" não diz a direção; quem entra na rua longe do carro reaparece perto dele depois do escuro; a resposta da Del fica completa na tela por cerca de 1,3 s.

### Rodada 2, 29/12/2026
Versão: `main` 23f83b1 com os PRs 19 (4e4a363), 20 (281fff0), 21 (3dfe5bc) e 22 (55b3037). A Delciane fez o merge dos PRs 21 e 22 durante a rodada; o jogo testado é igual à `main` e1a9df4 com os PRs 19 e 20.

**Parecer do Project Lead: os PRs 19 e 20 podem entrar. A câmera do Marcos, que já está na `main`, precisa de uma correção.**
- Testes automáticos: 376 de 376 unitários e os 117 do navegador. O da abertura falhou de novo com o computador ocupado e passou sozinho.
- Firefox e motor do Safari: abertura, passeio, telescópio, postal e Marcos até o fim, sem erro, a 60 quadros por segundo.
- Falas: 45 textos comparados, sem diferença.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Falando com o Marcos por baixo, o caminho natural, a cúpula fica cortada, inclusive em "Tá vendo a cúpula?" | `main` (PR 21) | Média | Corrigido no PR 25 |
| Com o celular em pé, o toque no aviso "Vire o celular de lado" passa a fala escondida | `main` | Leve | Corrigido no PR 25 |
| Desenho um pouco borrado no motor do Safari | `main`, já em `docs/bugs.md` | Leve | No iPhone da Delciane está nítido |
| Som no Firefox | Todos | - | Não conferido: máquina sem placa de som |
| `conversas.md` e `camera.md` contradizem a câmera do Marcos; `CHANGELOG.md` não cita os PRs 20 a 22 | Documentos | Leve | Corrigido no PR 25 |
| No motor do Safari, a aba "Roteiro" cobria o canto do jogo | Painel de testes | Leve | Corrigido |

Impressões, para a Delciane decidir: a dica não diz para que lado fica o telescópio; quem ouve o Marcos antes do telescópio precisa ouvir tudo de novo.

**Teste da Delciane, 29/12/2026:** 15 de 16 itens certos. No iPhone, a nitidez, os botões, a troca de aplicativo e o postal funcionaram. Falhou um: no modo silencioso não se ouve nada.
- **Causa provável (gravidade média):** `keepSoundAwake.ts` pede o modo de mídia por `navigator.audioSession`, mas o WebKit ignora o pedido, sem erro, em página que está dentro de outra sem permissão de microfone ([código do WebKit](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/Modules/audiosession/DOMAudioSession.cpp)). É o caso da homologação e da prévia. No site próprio o pedido deve valer, desde que `public/_headers` não proíba o microfone; falta ver em um iPhone.

Os achados da rodada 1 no `licencas.txt` e nos documentos sobre fachadas foram corrigidos nos PRs 19 e 20.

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

Não testado pelos agentes: celular de verdade, que a Delciane testa, som de ouvido e todas as quinas do mapa.
