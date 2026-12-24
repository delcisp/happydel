# Movimento da Del

Estado: Etapa 3. A Del anda numa área de teste com grade, sem mapa nem colisão.

## Regras
- Setas ou WASD, quatro direções, sem diagonal. Vale a última tecla apertada; ao soltá-la, volta a valer a anterior, se ainda estiver apertada.
- Ao soltar tudo, ela para na hora e fica em repouso, virada para a última direção.
- Contra a borda da área ela vira, mas fica em repouso em vez de marchar parada.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/config/walk.ts` | Velocidade, pixels por quadro, ritmo do repouso, teto de tempo |
| `src/systems/walk.ts` | Regras sem Phaser: direção, passo, quadro da folha |
| `src/systems/directionInput.ts` | Lê o teclado |
| `src/entities/Del.ts` | Sprite, sombra e posição |

## Posição e desenho
A posição é a dos pés: no quadro de 32 × 56, coluna 16 e a linha logo abaixo dos tênis (y=55). A fração do movimento fica guardada à parte e o desenho cai sempre em pixel inteiro. A câmera centraliza o meio do corpo, 23 px acima dos pés. A sombra é desenhada por código, em linhas de pixels.

## Folha de quadros
`public/assets/sprites/del/del-sheet.png`, 6 colunas × 4 linhas. Linhas: baixo, esquerda, direita, cima. Colunas 0-1 repouso, 2-5 caminhada.

## Ajustar o ritmo
80 px/s, com troca de quadro a cada 8 px (10 quadros por segundo, 5 passos por segundo). Como o quadro depende da distância, mudar só `WALK_SPEED` não faz o pé patinar mais. `WALK_PX_PER_FRAME` maior dá passo mais calmo e pé mais solto do chão; menor, o contrário.

## Para a Etapa 4
Num quadro muito lento a Del pode avançar 20 px de uma vez, mais que um tile de 16 px. A colisão precisa conferir o caminho, não só o ponto de chegada.
