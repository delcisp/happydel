# Foto com os amigos

Estado: etapa 4 da sprint das missões, aprovada em 02/01/2027. Falas aprovadas em 29/12/2026.

## Regras
- São quatro passos de `MISSION_STEPS`, e o passo atual é o que diz em que ponto a foto está. Não há outro estado para guardar.
- **Convite:** na mesa, qualquer um dos quatro amigos faz o convite. A tela escurece, e eles aparecem no banco de pedra (`BANCO_DA_FOTO`), no lugar que a Delciane escolheu em 02/01/2027: dois sentados e dois em pé atrás (`FRIEND_SPOTS`).
- **Pedido:** vale qualquer figurante em pé e parado a até 200 px de onde a câmera fica (`HELPER_RANGE`). Quem aceita anda até lá, primeiro na vertical e depois na horizontal, e não barra a Del até voltar ao lugar. Se veio de uma dupla de fotos, o par espera parado.
- **Pose:** uma luz no chão marca o lugar (ponto `foto`), na frente do banco. Perto dela o jogo senta a Del entre os amigos, espera quem fotografa chegar, conta 1,1 s e dispara o clarão.
- **Foto:** a Del vai até a pessoa e aperta **E**. Uma janela sobe na tela, com a foto à esquerda e o agradecimento à direita (`PHOTO_THANKS`, provisório). A imagem aparece aos poucos. Só depois de ela aparecer inteira é que E, Esc ou um toque fecha.
- Esc no convite e no pedido não avança. Depois do clarão, a fala não tem saída.
- Do pedido até a foto na mão, a até 400 px do lugar (`SQUARE_RANGE`), a câmera fica perto, mesmo na vista do monumento, e a tecla **E** não é dos amigos. Depois disso eles continuam na praça e voltam a conversar.
- Quem tira a foto aparece na caixa como "Pessoa": é alguém que estava por perto, sem nome.

## A foto de verdade
A Delciane mandou a foto em 02/01/2027. Ela **não está no repositório**, que é público e guarda tudo para sempre: aparecem sete pessoas. `public/assets/ui/foto-amigos.png` continua sendo a imagem de exemplo, montada com os desenhos do jogo por `python3 assets-src/telas/foto_exemplo.py`. Falta a Delciane decidir onde a foto fica quando o site for ao ar. A troca é só do arquivo, em 4 por 3.

Decisão da Delciane em 02/01/2027: a foto real fica **só no site, fora do GitHub**. Ela entra no lugar da imagem de exemplo na hora de publicar (Etapa 9), depois que as sete pessoas disserem sim. Nunca a adicione a um commit, nem a um PR.

## Gente sentada
`assets-src/sprites/sentados/build.py` monta os quadros a partir dos desenhos aprovados, sem redesenhar ninguém: o corpo desce 5 px e as coxas encurtam.

## Conferir
`?debug=foto` começa nesta missão, com as anteriores feitas.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/data/photo.ts` | Falas, nomes na caixa e legenda |
| `src/config/photo.ts` | Lugares, distâncias e tempos |
| `src/scenes/worldPhoto.ts` | A missão no mapa: convite, pedido, pose e entrega |
| `src/ui/photoView.ts` | A janela com a foto e o texto |
| `src/entities/Extra.ts`, `src/systems/extras.ts` | Figurante que anda até um lugar e volta (`goAlong`, `goBack`, `stepErrand`) |
