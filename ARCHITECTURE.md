# Arquitetura

Estado: Etapa 2 (configuração técnica). Tudo o que está em "Estrutura" já existe; o que falta está em "Planejado".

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
src/config/assets.ts    lista de imagens a carregar (vazia nesta etapa)
src/config/sceneKeys.ts nomes das cenas
src/config/debug.ts     leitura de ?debug na URL
src/types/debug.ts      formato de window.__HAPPYDEL__
src/scenes/             as cinco cenas e debugHook.ts
src/ui/                 telas, fonte de pixels própria e formas (ver docs/sistemas/interface.md)
```

## Fluxo das cenas
```
BootScene → PreloadScene → TitleScene → WorldScene + UIScene
                 └─ falha de arquivo: mensagem de erro e para aqui
```
- **BootScene:** ajusta o canvas à janela e acompanha o redimensionamento.
- **PreloadScene:** carrega `IMAGE_ASSETS`. Se algo falhar, mostra a mensagem em português com o arquivo.
- **TitleScene:** chama `createTitleScreen(scene, onStart)`; `onStart` abre a WorldScene.
- **WorldScene:** nesta etapa é só a tela técnica (grade, marcador neutro, câmera). Será substituída nas Etapas 3 e 4.
- **UIScene:** fica por cima da WorldScene, com câmera própria, e chama `createTestHud(scene)`.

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
| Marcador desenhado em posição inteira, fração guardada à parte | Evita que ele trema em relação à câmera. Vale repetir na Etapa 3. |
| Última tecla apertada define a direção | Quatro direções, sem diagonal. |
| Erro de carregamento detectado pela textura ausente | O evento `loaderror` não dispara quando o servidor responde 200 com HTML no lugar da imagem. Visto no `vite preview`. |
| Paleta em `#rrggbb` com `hexToNumber` | Textos do Phaser pedem CSS e formas pedem número. |
| `@types/node` instalado | Os arquivos de configuração e de teste rodam em Node e passam pela mesma checagem de tipos. |
| Som do próprio Phaser, sem Howler; sem banco de dados | Aprovado na Etapa 1. |

## Depuração
Funciona também na versão de produção, só com o parâmetro na URL.
- `?debug` cria `window.__HAPPYDEL__`, somente leitura: `activeScenes` (nomes das cenas ativas), `marker` (centro do marcador no mundo) e `camera` (canto superior esquerdo no mundo). Os dois últimos são `null` fora da WorldScene.
- `?debug=asset-error` faz o mesmo e pede um arquivo inexistente, para ver a tela de erro.

## Planejado
Ainda não existe código para nada disto. As pastas `src/entities`, `src/systems` e `src/data` estão vazias.

| Etapa | O que entra |
| --- | --- |
| 3 | Del e seu movimento, no lugar do marcador |
| 4 | Mapa do Largo e colisões, no lugar da grade |
| 5 | NPCs, conversas e caixa de diálogo |
| 6 | Cinemática de abertura |
| 7 | Luzes, figurantes e som |
