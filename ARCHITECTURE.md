# Arquitetura

Estado: Etapa 8 (qualidade). Tudo o que está em "Estrutura" já existe; o que falta está em "Planejado".

## Tecnologia
| Item | Versão |
| --- | --- |
| Phaser | 4.3.0 |
| TypeScript (estrito) | 7.1.2 |
| Vite | 8.4.5 |
| Vitest | 5.1.2 |
| Playwright | 1.66.1 |
| Node | 24 (também 22.12 ou 26 em diante; fixado em `.nvmrc`) |

`package-lock.json` fixa as versões exatas. `npm run build` roda a checagem de tipos antes de gerar `dist/`.

## Estrutura
```
index.html              página em pt-BR, fundo azul-marinho, canvas centralizado por CSS
src/main.ts             cria o jogo e registra as cenas
src/config/display.ts   480 × 270, tile de 16 px, cálculo do zoom e do tamanho do canvas
src/config/camera.ts    tempo e folgas da câmera afastada
src/config/palette.ts   cores de ASSET_CATALOG.md
src/config/assets.ts    folhas de quadros e arquivos do mapa a carregar
src/config/walk.ts      velocidade, ritmo do passo, teto de tempo por quadro e corpo dos pés
src/config/props.ts     transparência da árvore que esconde a Del
src/config/talk.ts      distâncias da conversa e do "Oi!", tempo do balão
src/config/extras.ts    ritmo, velocidade e distâncias dos figurantes
src/config/telescope.ts, postcard.ts, calls.ts  novidades da Etapa 7 (ver docs/sistemas/novidades.md)
src/config/call.ts      quem a Del chama, os caminhos e quem enche a praça
src/config/monument.ts  alcance dos barcos e lugar da luz
src/config/photo.ts     lugares, distâncias e tempos da foto com os amigos
src/config/missions.ts  tempo do aviso de missão cumprida
src/config/sceneKeys.ts nomes das cenas
src/config/debug.ts     leitura de ?debug na URL
src/types/debug.ts      formato de window.__HAPPYDEL__
src/scenes/             as cinco cenas, debugHook.ts, mapProps.ts, lightMap.ts, canvasSize.ts e screenCamera.ts
src/scenes/spokenLines.ts  falas de missão, uma por vez (cúpula e monumento)
src/scenes/worldCall.ts  a missão da cúpula (ver docs/sistemas/cupula.md)
src/scenes/PauseScene.ts  menu de pausa (ver docs/sistemas/pausa.md)
src/ui/pagePicture.ts   foto de verdade por cima do canvas
src/scenes/worldTalk.ts  NPCs do mapa e a conversa aberta (ver docs/sistemas/conversas.md)
src/scenes/stallOwners.ts  donos das barracas, na abertura e no jogo
src/scenes/worldExtras.ts  figurantes do mapa (ver docs/sistemas/figurantes.md)
src/scenes/worldTelescope.ts  telescópio e a vista que ele abre
src/data/npcs.ts        os oito NPCs e as falas aprovadas
src/data/call.ts        falas da missão da cúpula
src/data/monument.ts    pistas, respostas e lembranças dos barcos
src/data/photo.ts       falas da foto com os amigos
src/data/missions.ts    passos das missões, em ordem: dica e o que conclui cada um
src/data/calls.ts       chamadas das barracas; falas aprovadas e os donos da folha `donos-sheet.png`
src/systems/touchPad.ts lado do direcional em que está o dedo
src/systems/talk.ts     regras da conversa e do "Oi!", sem Phaser
src/systems/missions.ts  em que passo a Del está, sem Phaser
src/systems/extras.ts   regras dos figurantes, sem Phaser
src/systems/telescope.ts, postcard.ts, calls.ts  regras das novidades da Etapa 7, sem Phaser
src/systems/walk.ts     regras do movimento, sem Phaser (ver docs/sistemas/movimento.md)
src/systems/danceClock.ts relógio de quem dança e toca, pelas batidas da música, sem Phaser
src/systems/footsteps.ts  quando soa um passo da Del e qual, sem Phaser
src/systems/collision.ts  colisão dos pés com os retângulos do mapa, sem Phaser
src/systems/mapObjects.ts  leitura dos objetos do mapa, sem Phaser
src/systems/cameraFrame.ts  o que a câmera mostra, sem Phaser (ver docs/sistemas/camera.md)
src/systems/light.ts    cor da luz em um ponto do mapa, sem Phaser
src/systems/directionInput.ts  setas e WASD
src/entities/Character.ts  sprite, sombra e luz, comuns à Del, aos NPCs e aos figurantes
src/entities/Del.ts     movimento da Del
src/entities/Npc.ts     respiração, corpo e altura de um NPC
src/entities/Extra.ts   dança, respiração e passeio de um figurante
src/entities/Violinist.ts  violinista: só toca e barra a Del
src/ui/                 telas, fonte de pixels própria e formas (ver docs/sistemas/interface.md)
```

## Fluxo das cenas
```
BootScene → PreloadScene → TitleScene → OpeningScene + OpeningUIScene → WorldScene + UIScene
                                   ↑                                                  │
                                   └──────── EndingScene + OpeningUIScene ←───────────┘
                 └─ falha de arquivo: mensagem de erro e para aqui
```
- **BootScene:** ajusta o canvas à janela e acompanha o redimensionamento.
- **PreloadScene:** carrega `SPRITE_SHEETS` e os arquivos do mapa. Se algo falhar, mostra a mensagem em português com o arquivo.
- **TitleScene:** chama `createTitleScreen(scene, onStart)`; `onStart` abre a OpeningScene.
- **OpeningScene e OpeningUIScene:** a abertura, aprovada em 24/12/2026. Ver `docs/sistemas/abertura.md`.
- **EndingScene:** o final, que volta para a TitleScene. Divide com a abertura a classe `StreetCutscene` e as faixas da OpeningUIScene. Ver `docs/sistemas/final.md`.
- **WorldScene:** o mapa do Largo, a Del, os NPCs, os figurantes e a câmera.
- **SoundScene:** toca os sons do Largo por cima de todas as cenas e ouve a tecla M. Ver `docs/sistemas/audio.md`.
- **UIScene:** fica por cima da WorldScene, com câmera própria, e desenha as teclas de andar, as chamadas, as conversas e a vista do telescópio. Também ouve a tecla P do postal.

## Contrato do mapa
Cinco arquivos em `public/assets/maps/`, gerados por `assets-src/`. Os nomes ficam em `src/config/assets.ts`.

| Arquivo | O que é |
| --- | --- |
| `largo-fundo.png` | 2464 × 2432 px: chão, prédios, sombras e luz. Tudo o que a Del nunca passa por trás |
| `largo-objetos.png` e `.json` | Atlas do Phaser (JSON hash) com cada objeto que ela contorna, já iluminado |
| `largo-luz.png` | 308 × 304 px, um para cada 8 × 8 px do mapa: a cor que multiplica a Del, os NPCs e os figurantes. 255 não muda nada |
| `largo.tmj` | Tiled JSON ortogonal de 154 × 152 tiles de 16 px, com `tilesets: []` e só camadas de objetos |

Camadas de `largo.tmj`:

| Camada | Tipo | Uso |
| --- | --- | --- |
| `objetos` | retângulos | `name` é o desenho no atlas; `x` e `y`, o canto superior esquerdo. A propriedade `base` é a linha do chão, em px: o objeto cobre a Del quando ela está acima dessa linha |
| `colisao` | retângulos | Onde ela não pisa |
| `pontos` | pontos | `del_inicio`: onde ela nasce. `npc_` e o id de `src/data/npcs.ts`: os pés de cada NPC. `telescopio`: o pé dele. `violinista`: os pés. Se faltar algum, o jogo para com erro |
| `rotulos` | pontos | O nome do ponto é escrito no mapa, centrado nele, só com `?debug=nomes` |
| `vistas` | retângulos | `zona_nome`: onde os pés da Del afastam a câmera. `quadro_nome`: o que precisa caber na tela, no máximo 720 × 405 px com a Del. Nomes: `teatro` e `monumento` |
| `figurantes` | pontos | Os pés de cada figurante, com `pessoa`, `pose`, `danca` e, em quem anda, `ate_x` ou `ate_y`; em quem senta, `sentado` e `ordem`. Valores em `docs/sistemas/figurantes.md`; um inválido para o jogo com erro |

O jogo lê os arquivos ao abrir: mudar o mapa não pede mudança no código. A ordem de desenho é fundo, nomes e, por fim, a Del e os objetos pela linha do chão de cada um. Se faltar uma camada ou um desenho, o jogo para com erro; `tests/unit/largo.test.ts` confere isso antes.

## Contratos com a interface
```ts
createTitleScreen(scene: Phaser.Scene, onStart: () => void): void
createKeysHint(scene: Phaser.Scene): void
createTouchControls(scene: Phaser.Scene): void
createTalkOverlay(scene: Phaser.Scene): void
createCallOverlay(scene: Phaser.Scene): void
createTelescopeView(scene: Phaser.Scene): void
createPostcardKey(scene: Phaser.Scene): void
```
`onStart` deve ser chamado uma vez. O que for criado pela `scene` (objetos, teclas, tweens) é limpo pelo Phaser quando ela termina; ouvintes em `window` ou `document` não são.

## Decisões
| Decisão | Motivo |
| --- | --- |
| Zoom calculado por nós, com `Scale.NONE` | O `Scale.FIT` do Phaser usa zoom fracionário e deixa pixels de tamanhos diferentes. |
| Zoom inteiro em pixels físicos, não em pixels CSS | Continua nítido com a tela do sistema em 125% ou 150%. |
| Canvas de 480 × 270, maior só com a câmera afastada | Afastar a câmera em 480 × 270 descartaria pixels. Na resolução física o tempo todo, sem placa de vídeo, andar em 1920 × 1080 passava de 3,5 para 22 ms por quadro. Ver `docs/sistemas/camera.md`. |
| No celular o jogo ocupa a altura toda, com zoom fracionário | A tela é pequena e densa: um pixel a mais ou a menos não se vê, e a letra maior ajuda a ler. |
| Botões de toque em HTML, por cima da página | Aproveitam as sobras dos lados, que o canvas não cobre. Cada um envia a tecla que faz o mesmo, então não há segunda regra de controle. |
| Zoom fracionário só quando nem 1x cabe | O canvas nunca passa da janela. Nesse caso perde nitidez. |
| Sobra em volta do canvas na cor do céu | É o custo do zoom inteiro. Em 1280 × 720 o jogo ocupa 960 × 540. |
| `pixelArt` e `roundPixels` ligados | Sem suavização e sem posição quebrada. `pixelArt` já liga o outro; está explícito para não depender disso. |
| Del desenhada em posição inteira, fração guardada à parte | Evita que ela trema em relação à câmera. |
| Posição da Del = pés | É o ponto que pisa no mapa; serve para limites, colisão e ordem de desenho. |
| Quadro da caminhada escolhido pela distância andada | O ritmo do passo acompanha a velocidade em qualquer taxa de quadros. |
| Movimento usa `game.loop.rawDelta`, com teto de 250 ms | O `delta` suavizado do Phaser encolhe abaixo de ~15 quadros/s (BUG-03). O teto evita saltos depois de um travamento. |
| Colisão por função pura, sem a física do Phaser | A Del se move em um eixo por vez, contra retângulos. A função confere o caminho inteiro e é testável sem navegador. |
| O corpo de quem anda é um retângulo que muda de lugar na mesma lista | A colisão da Del continua uma só. Quem anda para antes de encostar nela, então não precisa de colisão própria. |
| Figurante fora da câmera não é desenhado | O Phaser desenharia todos. Poupa de 0,1 a 0,5 ms por quadro (ver `docs/sistemas/figurantes.md`). |
| Lista simples de retângulos, sem grade de busca | Poucas centenas de comparações por quadro não aparecem na medição. |
| Sem ajuda de quina | O corpo tem 12 px e os vãos, 32: sobram 20 px. |
| Última tecla apertada define a direção | Quatro direções, sem diagonal. |
| Erro de carregamento detectado pela textura ausente | O evento `loaderror` não dispara quando o servidor responde 200 com HTML no lugar da imagem. Para o mapa, confere o cache de tilemaps; para o atlas, se há recortes. Visto no `vite preview`. |
| Fundo do mapa em uma imagem só, sem tiles | A arte e a luz são pintadas ponto a ponto e quase não se repetem. Uma imagem de 2464 × 2464 ocupa uns 23 MB de memória de vídeo e fica abaixo do limite de 4096 px. |
| Luz pintada nas imagens; só a Del recebe tinta | Ver "Luz". |
| Indicador, balões e caixa na UIScene, projetados do mapa | Ficam em 480 × 270 e legíveis com a câmera afastada. |
| A câmera volta ao normal durante a conversa | Na vista a Del fica no pé da tela, onde a caixa a cobriria. |
| Postal pintado em uma textura fora da tela, não copiado do canvas | A interface não precisa sumir por um quadro, e o tamanho e o zoom não dependem da janela. |
| Paleta em `#rrggbb` com `hexToNumber` | Textos do Phaser pedem CSS e formas pedem número. |
| `@types/node` instalado | Os arquivos de configuração e de teste rodam em Node e passam pela mesma checagem de tipos. |
| Som do próprio Phaser, sem Howler; sem banco de dados | Aprovado na Etapa 1. |
| Limitador na saída, com o ganho automático do compressor desfeito | Junto ao palco a mistura quase não tinha folga. Abaixo de -3 dB nada muda de volume. |
| O carro, a Del, o violinista, o palco, a conversa e o postal falam direto com a SoundScene | O som sai no mesmo quadro do desenho, sem relógio à parte. |
| Os sons ficam em uma cena própria, sempre ativa | A música não recomeça quando a abertura dá lugar ao jogo, e os arquivos carregam sem segurar o começo. |

## Depuração
Funciona também na versão de produção, só com o parâmetro na URL.
- `?debug` cria `window.__HAPPYDEL__`, somente leitura: `activeScenes` (nomes das cenas ativas), `player` (pés da Del no mundo, direção e se está andando), `playerLight` (cor da luz na Del), `camera` (trecho do mundo na tela: canto superior esquerdo e tamanho), `talk` (conversa aberta, indicador e "Oi!"), `extras` (figurantes, na ordem do mapa: pés, quadro, luz e se aparece), `violinist` (igual), `mission` (dica do passo e missão recém-terminada), `telescope` (indicador, vista aberta e andamento), `dance` (indicador, sequência, acertos e a próxima luz) e `photo` (indicador, se a Del espera, andamento da foto na tela e onde estão os amigos). Os dez últimos são `null` fora da WorldScene.
- `?debug=asset-error` faz o mesmo e pede um arquivo inexistente, para ver a tela de erro.
- `?debug=nomes` faz o mesmo, escreve os nomes dos lugares no mapa e pula a abertura.
- `?debug=sem-abertura` faz o mesmo e pula só a abertura.
- `?debug=cupula`, `?debug=monumento` e `?debug=foto` pulam a abertura e começam nessas missões.
- `call`, em `window.__HAPPYDEL__`: chamada de barraca na tela agora.
- `sound`, em `window.__HAPPYDEL__`: som desligado ou não; volume, filtro e lado (`pan`) de cada som; e `played`, quantas vezes cada som de uma vez só já tocou. A SoundScene não aparece em `activeScenes`.
- `opening`, em `window.__HAPPYDEL__`: carro, Del, fala e câmera; `null` fora da abertura. `ending`: o mesmo, no final.

## Luz
A noite e as poças de luz são pintadas pelo gerador direto em `largo-fundo.png` e `largo-objetos.png`. O jogo não tem camada de luz: por quadro, a luz custa uma consulta de cor para a Del, com qualquer número de postes.

- **A Del** é multiplicada pela cor de `largo-luz.png` no ponto dos pés, misturada entre os quatro pontos vizinhos. Os pixels são lidos uma vez, ao abrir o Largo. Regras em `docs/sistemas/movimento.md`.
- **Por que não as luzes do Phaser:** `Light` recalcula cada pixel iluminado e `PointLight` desenha todas as luzes, mesmo fora da tela, e soma cor em vez de clarear a noite.
- **Por que não uma camada que multiplica a tela** (o protótipo `?debug=luz`, já removido): custava cerca de 1 ms por quadro e escurecia também as janelas e lâmpadas acesas.
- **Limite:** a luz é fixa. Tremular, apagar ou acompanhar o carro pediria peças separadas. Os NPCs recebem a mesma tinta da Del, uma vez só, por ficarem parados; os figurantes que andam, a cada quadro.

Medido em 24/12/2026 com a Del andando no Largo, quatro rodadas de 3 s alternadas entre as versões, Chromium sem janela (desenho por software, sem placa de vídeo: pior caso). O tempo é o do quadro inteiro, com o desenho terminado:

| | Quadros/s (teto de 60) | Tempo por quadro, mediana | p95 |
| --- | --- | --- | --- |
| Planta em blocos, sem luz | 60 | 3,8 a 4,1 ms | 4,4 a 4,6 ms |
| Planta em blocos, protótipo de luz | 60 | 4,8 a 5,2 ms | 5,2 a 5,8 ms |
| Mapa com arte e luz pintada | 60 | 2,1 a 2,4 ms | 2,4 a 3,1 ms |
