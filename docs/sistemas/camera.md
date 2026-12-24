# Câmera

Estado: Etapa 5. A câmera segue a Del e se afasta em frente ao Teatro Amazonas e ao monumento, para mostrá-los inteiros.

## Regras
- **Normal:** mostra 480 × 270 px do mapa, com a Del no centro.
- **Vista:** quando os pés da Del entram em `zona`, a câmera se afasta em 0,8 s e centraliza `quadro`. Volta quando ela passa 32 px da borda da zona; essa folga evita ir e vir.
- Se `quadro` e a Del não couberem juntos, a Del tem prioridade: a câmera desce com ela e o alto do quadro sai da tela.
- Durante uma conversa a câmera volta ao normal, para a caixa não cobrir a Del; depois se afasta de novo.
- Nunca mostra fora do mapa. Colisão, velocidade e controles não mudam.
- Cada vista tem `zona_nome` e `quadro_nome` na camada `vistas` do mapa e o nome em `LARGO_MAP.vistas`. As zonas ficam longe uma da outra: a câmera volta ao normal antes de chegar à próxima.

## Tamanhos
N é quantos pixels físicos cada pixel do jogo ocupa na janela. Parada, a imagem é sempre nítida; só os 0,8 s de passagem usam zoom fracionário.

| N | Janela, por exemplo | Canvas na vista | Pixel do mapa na vista | Mapa visto |
| --- | --- | --- | --- | --- |
| 1 | menor que 960 × 540 | 480 × 270 | meio pixel, com perda | 960 × 540 |
| 2 | 1366 × 768 | 960 × 540 | 1 | 960 × 540 |
| 3 | 1440 × 810 | 1440 × 810 | 2 | 720 × 405 |
| 4 | 1920 × 1080 | 960 × 540 | 2 | 960 × 540 |

Com a câmera normal o canvas é sempre 480 × 270, ampliado pelo CSS. Ele cresce no primeiro quadro da passagem e encolhe no fim da volta; o tamanho do jogo na tela não muda.

**Teatro, mais perto** (pedido da Delciane em 24/12/2026: "quero mais proximo pois o teatro ele eh enorme"): mostra 640 × 360 px do mapa, e 720 × 405 com N = 3. As vistas assim ficam em `CLOSE_VISTAS`. Com N = 1 e 2 o zoom é fracionário (0,75 e 1,5), e os pixels saem de tamanhos um pouco diferentes: não há zoom inteiro entre o de perto e o de longe. O monumento e a abertura seguem a tabela.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/config/camera.ts` | Tempo e folgas |
| `src/systems/cameraFrame.ts` | Regras sem Phaser: zona, passagem, enquadramento e zoom |
| `src/scenes/canvasSize.ts` | Ajusta o canvas à janela e troca o tamanho dele |
| `src/scenes/screenCamera.ts` | Mantém a interface em 480 × 270 com qualquer canvas |

## Desempenho
Tempo por quadro com o desenho terminado, medianas de três rodadas de 3 s em 24/12/2026, Chromium sem janela e sem placa de vídeo (pior caso). 60 quadros/s em tudo, menos na vista com N = 3: 56 a 58.

| | N = 2 | N = 3 | N = 4 |
| --- | --- | --- | --- |
| Antes, andando | 3,2 a 3,6 ms | 3,3 ms | 3,2 a 3,7 ms |
| Agora, andando | 3,4 a 3,5 ms | 3,2 a 3,6 ms | 3,3 a 3,6 ms |
| Agora, na vista | 6,0 a 7,0 ms | 11,4 a 11,8 ms | 6,5 a 7,3 ms |
