# Abertura

Estado: rascunho da Etapa 6, aguardando aprovação da Delciane. Dura cerca de 31 s e não aceita comandos.

Falta: a chegada do carro e o motorista também no estilo ilustrado. Dependem de imagens da Delciane; até lá, a chegada é no mapa e o motorista aparece no retrato da caixa.

## Roteiro
1. A tela clareia com o Largo, a rua e a Paróquia. O carro entra por cima e vem reto pela Rua 10 de Julho.
2. Ele freia, com as lanternas acesas, e para no ponto `carro_parada`. A câmera se aproxima.
3. A tela escurece e abre a cena ilustrada, com a Del no banco de trás. Motorista: "É aqui?" Ela olha pela janela: o Teatro e o Largo aceso, com gente andando e conversando. Volta para ela: "Sim, é aqui!" A tela escurece de novo e volta ao mapa.
4. A porta de trás abre, a Del desce na calçada da igreja e a porta fecha.
5. O carro segue reto e sai por baixo.
6. Ela atravessa a rua até `del_inicio`, com a câmera atrás. As faixas pretas saem e a WorldScene assume, com a Del e a câmera no mesmo lugar.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/scenes/OpeningScene.ts` | O roteiro, em `play()`, e a câmera |
| `src/scenes/OpeningUIScene.ts` | Faixas pretas e falas |
| `src/config/opening.ts` | Tempos, velocidades e distâncias |
| `src/data/opening.ts` | As falas |
| `src/systems/carRide.ts` | Chegada e partida do carro, sem Phaser |
| `src/entities/Car.ts` | Desenho do carro, porta, faróis e balanço do motor |
| `src/ui/speechBox.ts` | Caixa de fala |
| `src/ui/cabin.ts` | Cena ilustrada da Del no carro |
| `src/ui/windowView.ts` | Vista da janela: camadas que deslizam e figurantes |
| `src/ui/openingView.ts` | O que toda cena ilustrada tem |

## Som
`public/assets/audio/largo-ao-longe.mp3`: conversas sem palavras, risadas e música abafada, em volta de 32 s. Começa leve dentro do carro, sobe quando ela olha pela janela e cresce na travessia (volumes em `MURMUR_VOLUME`). Some quando o controle é liberado: o som do Largo é da Etapa 7. A música é um acompanhamento provisório, e não a do palco. Sem o arquivo, a cena segue muda.

## Regras
- Na vista da janela o Teatro aparece de frente, para ser reconhecido. Da calçada da Paróquia, na planta, ele ficaria de lado.
- `play()` é um gerador: cada `yield` espera o próximo quadro e recebe os milissegundos dele. A ordem do código é a ordem da cena.
- O último enquadramento usa o mesmo `followFrame` da WorldScene, e a Del termina virada para baixo, como ela começa lá. Se `del_inicio` ou a direção inicial mudar, conferir a passagem.
- A Del desce na altura de `del_inicio`, para atravessar em linha reta. A caminhada não confere colisão: o caminho precisa estar livre.
- Um rosto novo é uma linha nova em `retratos.png`.
