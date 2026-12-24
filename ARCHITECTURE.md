# Arquitetura

Estado: Etapa 4, primeira entrega (Del andando na planta em blocos do Largo). Tudo o que está em "Estrutura" já existe; o que falta está em "Planejado".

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
src/config/display.ts   480 × 270, tile de 16 px, cálculo do zoom (computeZoom)
src/config/palette.ts   cores de ASSET_CATALOG.md
src/config/assets.ts    folhas de quadros, mapa e tileset a carregar
src/config/walk.ts      velocidade, ritmo do passo, teto de tempo por quadro e corpo dos pés
src/config/sceneKeys.ts nomes das cenas
src/config/debug.ts     leitura de ?debug na URL
src/types/debug.ts      formato de window.__HAPPYDEL__
src/scenes/             as cinco cenas, debugHook.ts e lightPrototype.ts
src/systems/walk.ts     regras do movimento, sem Phaser (ver docs/sistemas/movimento.md)
src/systems/collision.ts  colisão dos pés com os retângulos do mapa, sem Phaser
src/systems/mapObjects.ts  leitura dos objetos do mapa, sem Phaser
src/systems/directionInput.ts  setas e WASD
src/entities/Del.ts     sprite, sombra e posição da Del
src/ui/                 telas, fonte de pixels própria e formas (ver docs/sistemas/interface.md)
```

## Fluxo das cenas
```
BootScene → PreloadScene → TitleScene → WorldScene + UIScene
                 └─ falha de arquivo: mensagem de erro e para aqui
```
- **BootScene:** ajusta o canvas à janela e acompanha o redimensionamento.
- **PreloadScene:** carrega `SPRITE_SHEETS`, o mapa e o tileset. Se algo falhar, mostra a mensagem em português com o arquivo.
- **TitleScene:** chama `createTitleScreen(scene, onStart)`; `onStart` abre a WorldScene.
- **WorldScene:** o mapa do Largo, a Del e a câmera.
- **UIScene:** fica por cima da WorldScene, com câmera própria, e chama `createTestHud(scene)`.

## Contrato do mapa
`public/assets/maps/largo.tmj`: Tiled JSON ortogonal, tiles de 16 px, tileset embutido `blocos` (`public/assets/tilesets/blocos.png`). Os nomes ficam em `LARGO_MAP` (`src/config/assets.ts`).

| Camada | Tipo | Uso |
| --- | --- | --- |
| `chao`, `blocos` | tiles | Sempre embaixo da Del |
| `objetos` | tiles soltos | Árvores, postes, barracas e o que ela contorna. A propriedade `base` é a linha do chão, em px: o objeto cobre a Del quando ela está acima dessa linha |
| `colisao` | retângulos | Onde ela não pisa |
| `pontos` | pontos | `del_inicio`: onde ela nasce. Se faltar, o jogo para com erro |
| `rotulos` | pontos | O nome do ponto é escrito no mapa, centrado nele |

O jogo lê o arquivo ao abrir: mudar o mapa não pede mudança no código. A ordem de desenho é chão, blocos, rótulos, depois a Del e os objetos pela linha do chão de cada um, e por fim a luz (só no protótipo). Se faltar uma camada, o jogo para com erro.

## Contratos com a interface
```ts
createTitleScreen(scene: Phaser.Scene, onStart: () => void): void
createTestHud(scene: Phaser.Scene): void
```
`onStart` deve ser chamado uma vez. O que for criado pela `scene` (objetos, teclas, tweens) é limpo pelo Phaser quando ela termina; ouvintes em `window` ou `document` não são.

## Decisões
| Decisão | Motivo |
| --- | --- |
| Zoom calculado por nós, com `Scale.NONE` | O `Scale.FIT` do Phaser usa zoom fracionário e deixa pixels de tamanhos diferentes. |
| Zoom inteiro em pixels físicos, não em pixels CSS | Continua nítido com a tela do sistema em 125% ou 150%. |
| Zoom fracionário só quando nem 1x cabe | O canvas nunca passa da janela. Nesse caso perde nitidez. |
| Sobra em volta do canvas na cor do céu | É o custo do zoom inteiro. Em 1280 × 720 o jogo ocupa 960 × 540. |
| `pixelArt` e `roundPixels` ligados | Sem suavização e sem posição quebrada. `pixelArt` já liga o outro; está explícito para não depender disso. |
| Del desenhada em posição inteira, fração guardada à parte | Evita que ela trema em relação à câmera. |
| Posição da Del = pés | É o ponto que pisa no mapa; serve para limites, colisão e ordem de desenho. |
| Quadro da caminhada escolhido pela distância andada | O ritmo do passo acompanha a velocidade em qualquer taxa de quadros. |
| Movimento usa `game.loop.rawDelta`, com teto de 250 ms | O `delta` suavizado do Phaser encolhe abaixo de ~15 quadros/s (BUG-03). O teto evita saltos depois de um travamento. |
| Colisão por função pura, sem a física do Phaser | Só a Del se move, em um eixo por vez, contra retângulos parados. A função confere o caminho inteiro e é testável sem navegador. |
| Lista simples de retângulos, sem grade de busca | Poucas centenas de comparações por quadro não aparecem na medição. |
| Sem ajuda de quina | O corpo tem 12 px e os vãos, 32: sobram 20 px. |
| Última tecla apertada define a direção | Quatro direções, sem diagonal. |
| Erro de carregamento detectado pela textura ausente | O evento `loaderror` não dispara quando o servidor responde 200 com HTML no lugar da imagem. Para o mapa, confere o cache de tilemaps. Visto no `vite preview`. |
| Paleta em `#rrggbb` com `hexToNumber` | Textos do Phaser pedem CSS e formas pedem número. |
| `@types/node` instalado | Os arquivos de configuração e de teste rodam em Node e passam pela mesma checagem de tipos. |
| Som do próprio Phaser, sem Howler; sem banco de dados | Aprovado na Etapa 1. |

## Depuração
Funciona também na versão de produção, só com o parâmetro na URL.
- `?debug` cria `window.__HAPPYDEL__`, somente leitura: `activeScenes` (nomes das cenas ativas), `player` (pés da Del no mundo, direção e se está andando) e `camera` (canto superior esquerdo no mundo). Os dois últimos são `null` fora da WorldScene.
- `?debug=asset-error` faz o mesmo e pede um arquivo inexistente, para ver a tela de erro.
- `?debug=luz` faz o mesmo e liga o protótipo de luz.

## Protótipo de luz (`?debug=luz`)
Não faz parte do jogo: serve para decidir a ideia 5. A noite e as poças de luz são pintadas uma vez em uma textura de 1/4 do tamanho do mapa, que multiplica as cores de tudo o que está embaixo. Por quadro é uma imagem só, com qualquer número de postes.

- **Por que não as luzes do Phaser:** `Light` recalcula cada pixel iluminado e `PointLight` desenha todas as luzes, mesmo fora da tela, e soma cor em vez de clarear a noite.
- **Limite:** a luz é fixa. Tremular, apagar ou acompanhar o carro pediria poças separadas.

Medido em 24/12/2026 no mapa do Largo, com a Del andando, três rodadas de 3 s alternadas, Chromium sem janela (desenho por software, sem placa de vídeo: pior caso):

| | Quadros/s (teto de 60) | Tempo por quadro, mediana | p95 |
| --- | --- | --- | --- |
| Sem luz | 60 | 4,6 a 4,9 ms | 6,0 a 6,7 ms |
| Com luz | 60 | 5,4 a 5,9 ms | 6,8 a 7,5 ms |

Esses números são de antes de os objetos virarem imagens soltas. No reteste do QA, com outro método, essa mudança custou de 1 a 1,5 ms por quadro, e o jogo seguiu em 60 quadros/s com e sem luz.

## Planejado
Ainda não existe código para nada disto. A pasta `src/data` está vazia.

| Etapa | O que entra |
| --- | --- |
| 4 | Arte do mapa, no lugar dos blocos |
| 5 | NPCs, conversas e caixa de diálogo |
| 6 | Cinemática de abertura |
| 7 | Luzes, figurantes e som |
