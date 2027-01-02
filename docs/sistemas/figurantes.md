# Figurantes

Estado: Etapa 5. Pessoas sem nome nem história: dançam, ficam paradas, sentam, passeiam ou tiram foto uma da outra. Nunca têm a tecla E, balão ou conversa. As exceções são a dança do show, em que quatro do público contam algo à Del (ver `show.md`), e quem tira a foto dela com os amigos (ver `foto.md`).

## Regras
- **Dança:** dois quadros, 450 ms cada, no mesmo compasso. Cada um atrasa de 0 a 120 ms, sempre o mesmo tanto.
- **Parados** respiram, cada um a seu tempo.
- **Quem anda** vai e volta em linha reta, para os lados ou para cima e para baixo, a 32 px/s (a Del anda a 80) e para 1,5 s em cada ponta. Com a Del até 28 px adiante, ele para e espera; nunca encosta nela por conta própria.
- **Duplas de foto** (pedido da Delciane em 24/12/2026): um ergue o celular e o outro posa com o braço para cima; o flash dispara, e na vez seguinte trocam. Cada vez dura 4,2 s. Os dois ficam de frente um para o outro, na mesma linha do mapa: é ela que põe a dupla no mesmo tempo, e cada linha tem o seu atraso.
- Ninguém fica na pista da Rua 10 de Julho nem no caminho da Del na abertura: o carro e ela passam sem conferir colisão.
- **Sentados** respiram como quem está em pé e não dançam, não andam nem tiram foto. Não têm corpo próprio: quem barra a Del é o banco ou a mesa, na camada `colisao`.
- Os demais barram a Del com a área dos pés, como os NPCs. A colisão de quem anda acompanha a posição.
- A luz vem de `largo-luz.png` no ponto dos pés: uma vez para quem fica no lugar, a cada quadro para quem anda.
- Só quem aparece na câmera é animado e desenhado. Quem anda continua andando fora dela.

## Banda no palco
Quatro músicos em cima do palco, só animados: `src/systems/band.ts` e `src/scenes/worldBand.ts`. Quatro quadros de 225 ms, então o público balança no mesmo compasso. Os lugares são os pontos `banda_*` do mapa, e `palco_ordem` é a linha que decide quem cobre quem: só quem está ao norte do palco fica atrás dele. Folha de 4 × 4 quadros de 64 × 56, gerada por `python3 assets-src/sprites/banda/build.py`.

## Mapa
Camada `figurantes` de `largo.tmj`, obrigatória. Cada ponto são os pés de um figurante:

| Propriedade | Valor |
| --- | --- |
| `pessoa` | Inteiro de 0 a 19: a linha na folha |
| `pose` | `frente`, `costas`, `esquerda` ou `direita` |
| `danca` | Verdadeiro ou falso; só de frente ou de costas |
| `ate_x` ou `ate_y` | Só em quem anda: a outra ponta do caminho, em px do mapa |
| `foto` | Só nas duplas de foto: `primeiro` ou `segundo` a tirar. Pose `direita` ou `esquerda` |
| `sentado` | Opcional: verdadeiro em quem está sentado, em qualquer pose |
| `ordem` | Opcional, só em quem está sentado: a profundidade no desenho, em px do mapa, no lugar do `y` dos pés. Maior que a `base` do móvel, a pessoa fica na frente dele; menor, atrás |

Valor inválido para o jogo com um erro que diz qual figurante é. `tests/unit/largo.test.ts` confere se ninguém pisa em obstáculo ou em outra pessoa, se quem está sentado fica a até 12 px de um obstáculo (o móvel) e não sobrepõe ninguém, e se a Del chega a todos os lugares mesmo com os caminhos inteiros de quem anda bloqueados.

## Folha
`public/assets/sprites/figurantes/figurantes-sheet.png`, 27 colunas × 20 pessoas, quadros de 32 × 56, pés como os da Del. Colunas: 0-1 frente, 2-3 costas, 4-5 lado direito, 6-7 dança de costas, 8-9 dança de frente, 10-13 caminhada para a direita, 14 celular erguido, 15 flash, 16 posando, 17-18 passos para baixo, 19-20 passos para cima, 21-22 sentado de frente, 23-24 sentado de costas, 25-26 sentado virado para a direita. A esquerda é a direita espelhada; o eixo dos pés passa da coluna 16 para a 15 do quadro, e o código desloca 1 px para os pés não saírem do lugar.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/config/extras.ts` | Ritmo, defasagens, velocidade, parada e distância de espera |
| `src/systems/extras.ts` | Regras sem Phaser: leitura do mapa, quadros, ida e volta, quem aparece na câmera |
| `src/entities/Extra.ts` | O figurante no mundo e o corpo que a Del contorna |
| `src/scenes/worldExtras.ts` | Cria todos e atualiza os que aparecem |

## Desempenho
Medido em 24/12/2026 com 36 figurantes em lugares provisórios e a Del parada, três rodadas de 4 s, Chromium sem placa de vídeo. Tempo do quadro inteiro, mediana; sempre a 60 quadros/s:

| | Sem figurantes | Com 36 | Com 36, desenhando também os de fora da câmera |
| --- | --- | --- | --- |
| Perto do palco (24 na tela) | 2,1 a 2,2 ms | 2,9 a 3,0 ms | 3,1 a 3,2 ms |
| Vista do Teatro (12 na tela) | 4,8 a 5,2 ms | 5,4 a 5,6 ms | 5,9 a 6,0 ms |
