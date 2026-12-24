# Movimento da Del

Estado: Etapa 4. A Del anda no mapa do Largo, com colisão, e recebe a luz do lugar onde pisa.

## Regras
- Setas ou WASD, quatro direções, sem diagonal. Vale a última tecla apertada; ao soltá-la, volta a valer a anterior, se ainda estiver apertada.
- Ao soltar tudo, ela para na hora e fica em repouso, virada para a última direção.
- Contra um obstáculo ou a borda do mapa ela vira, mas fica em repouso em vez de marchar parada.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/config/walk.ts` | Velocidade, pixels por quadro, ritmo do repouso, teto de tempo, corpo dos pés |
| `src/systems/walk.ts` | Regras sem Phaser: direção, passo, quadro da folha |
| `src/systems/collision.ts` | `sweepFeet`: até onde os pés chegam, sem Phaser |
| `src/systems/directionInput.ts` | Lê o teclado |
| `src/systems/light.ts` | `lightAt`: cor da luz em um ponto do mapa, sem Phaser |
| `src/scenes/lightMap.ts` | Lê os pixels de `largo-luz.png` uma vez, ao abrir o Largo |
| `src/entities/Character.ts` | Sprite, sombra e cor da luz, comuns à Del e aos NPCs |
| `src/entities/Del.ts` | Movimento e direção da Del |

## Posição e desenho
A posição é a dos pés: no quadro de 32 × 56, coluna 16 e a linha logo abaixo dos tênis (y=55). A fração do movimento fica guardada à parte e o desenho cai sempre em pixel inteiro. A câmera centraliza o meio do corpo, 23 px acima dos pés; em frente ao Teatro ela se afasta (ver `camera.md`). A sombra é desenhada por código, em linhas de pixels.

## Folha de quadros
`public/assets/sprites/del/del-sheet.png`, 6 colunas × 4 linhas. Linhas: baixo, esquerda, direita, cima. Colunas 0-1 repouso, 2-5 caminhada.

## Ajustar o ritmo
80 px/s, com troca de quadro a cada 8 px (10 quadros por segundo, 5 passos por segundo). Como o quadro depende da distância, mudar só `WALK_SPEED` não faz o pé patinar mais. `WALK_PX_PER_FRAME` maior dá passo mais calmo e pé mais solto do chão; menor, o contrário.

## Colisão
- O corpo que esbarra tem 12 × 8 px, centrado nos pés e acima deles. O resto da figura passa na frente das fachadas.
- `sweepFeet` confere o caminho inteiro, não só a chegada. Num quadro muito lento a Del avança 20 px de uma vez e mesmo assim para em uma parede de 1 px.
- Ela para exatamente encostada: os retângulos do mapa devem ter medidas inteiras.
- Se nascer dentro de um obstáculo, consegue sair dele, mas isso é erro do mapa.
- Vãos de 2 tiles (32 px) deixam 20 px de folga, por isso não há ajuda de quina.
- A folga na borda do mapa mantém a figura inteira na tela: 14 px dos lados, 48 em cima e 2 embaixo.

## Luz na Del
- O mapa já vem com a noite e as luzes pintadas. A cada quadro a Del é multiplicada pela cor de `largo-luz.png` no ponto dos pés.
- Cada ponto dessa imagem vale 8 × 8 px do mapa. `lightAt` mistura os quatro vizinhos, para a cor mudar aos poucos e não piscar.
- 255 nos três canais deixa a Del com as cores da ficha aprovada. A sombra dela não muda.
- Sem WebGL a Del fica com as cores originais, sem noite: o modo Canvas do Phaser ignora `setTint` (mesma causa do BUG-02).
