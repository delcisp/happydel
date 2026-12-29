# Abertura

Estado: Etapa 6, aprovada pela Delciane em 24/12/2026. Dura cerca de 29 s e não aceita comandos. Não há opção de pular, por decisão dela.

## Roteiro
| Tempo | O que acontece |
| --- | --- |
| 0 a 3 s | A tela clareia no mapa. O carro vem reto pela Rua 10 de Julho. |
| 3 a 6,5 s | Dissolve para dentro do carro, ainda andando: a rua passa nos vidros, três luzes cruzam o rosto da Del, e ele para com um balanço. |
| 6,5 a 8,5 s | Motorista: "É aqui?" |
| 8,5 a 14,5 s | Corte direto para a janela. O Teatro primeiro; o olhar desliza para a esquerda e para no Largo, com o monumento e as pessoas, por 1,5 s (ordem pedida pela Delciane em 24/12/2026: "ela chega vendo primeiro um pouco do teatro e depois o largo"). |
| 14,5 a 17,5 s | Corte direto para ela: pisca, sorri e responde "Sim, é aqui!" |
| 17,5 a 22 s | Dissolve para o mapa. Ela desce na calçada da igreja e o carro vai embora. |
| 22 a 29 s | Ela atravessa, passa pela frente do poste e pisa no calçamento em ondas (`del_inicio`). A câmera se afasta, mostra o monumento e a praça acesa, volta para ela e a WorldScene assume. |

O Teatro não cabe na câmera do fim: da beira da praça até ele são mais de 900 px, e a câmera afastada mostra 540.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/scenes/OpeningScene.ts` | O roteiro, em `play()` |
| `src/scenes/StreetCutscene.ts` | O que a abertura e o final têm em comum: rua, carro, Del e câmera |
| `src/scenes/OpeningUIScene.ts` | Faixas pretas e falas |
| `src/config/opening.ts` | Tempos, velocidades e distâncias |
| `src/data/opening.ts` | As falas |
| `src/systems/carRide.ts` | Chegada, viagem, balanço e partida do carro, sem Phaser |
| `src/entities/Car.ts` | Desenho do carro, porta, faróis e balanço do motor |
| `src/ui/speechBox.ts` | Caixa de fala |
| `src/ui/cabin.ts` | Cena ilustrada da Del no carro |
| `src/ui/windowView.ts` | Vista da janela: camadas que deslizam e figurantes |
| `src/data/windowView.json` | Medidas, camadas e figurantes da vista; o gerador da arte lê o mesmo arquivo |
| `src/ui/openingView.ts` | O que toda cena ilustrada tem |

## Som
O mesmo do Largo, abafado dentro do carro e mais aberto quando ela olha pela janela, mais o motor, a porta e a partida do carro: ver `audio.md`. A Delciane ouviu em 24/12/2026 um som de fundo sintetizado e não gostou. Por isso, só gravações de verdade com licença livre, e não vozes sintetizadas.

## Regras
- A vista da janela é de lado: a frente do carro fica à esquerda da imagem. As distâncias são as do mapa. Só o Teatro foi trazido mais para perto do centro, para caber na janela.
- Cada camada desliza conforme a distância até a rua. O chão desliza linha por linha.
- Antes da vista, os vidros do carro mostram só árvores e luzes desfocadas: o Teatro é surpresa.
- Na janela aparece só a vista, sem a Del: o foco é o Teatro e o Largo. Pedido da Delciane em 26/12/2026; antes ela aparecia de costas.
- Na dissolução, a cena ilustrada é composta como uma imagem só (`setFiltersForceComposite`).
- `play()` é um gerador: cada `yield` espera o próximo quadro e recebe os milissegundos dele. A ordem do código é a ordem da cena.
- O último enquadramento usa o mesmo `followFrame` da WorldScene, e a Del termina virada para baixo, como ela começa lá. Se `del_inicio` ou a direção inicial mudar, conferir a passagem.
- A caminhada não confere colisão: o caminho até `del_inicio` precisa estar livre.
- Um rosto novo é uma linha nova em `retratos.png`.
