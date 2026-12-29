# Foto com os amigos

Estado: etapa 4 da sprint das missões, aguardando a aprovação da Delciane. Falas aprovadas em 29/12/2026.

## Regras
- São quatro passos de `MISSION_STEPS`, e o passo atual é o que diz em que ponto a foto está. Não há outro estado para guardar.
- **Convite:** na mesa, qualquer um dos quatro amigos faz o convite. A tela escurece, e eles e a Del aparecem na frente do monumento.
- **Pedido:** vale qualquer figurante em pé e parado a até 200 px de onde a câmera fica (`HELPER_RANGE`). Quem aceita anda até lá, primeiro na vertical e depois na horizontal, e não barra a Del até voltar ao lugar. Se veio de uma dupla de fotos, o par espera parado.
- **Pose:** uma luz no chão marca o lugar (ponto `foto`), no meio dos amigos. Perto dela o jogo ajeita a Del, espera quem fotografa chegar, conta 1,1 s e dispara o clarão.
- **Foto:** a Del vai até a pessoa e aperta **E**. A foto sobe na tela, e a imagem aparece aos poucos no papel. Só depois de ela aparecer inteira é que E, Esc ou um toque fecha.
- Esc no convite e no pedido não avança. Depois do clarão, a fala não tem saída.
- Do pedido até a foto na mão, a até 400 px do lugar (`SQUARE_RANGE`), a câmera fica perto, mesmo na vista do monumento, e a tecla **E** não é dos amigos. Depois disso eles continuam na praça e voltam a conversar.
- Quem tira a foto aparece na caixa como "Pessoa": é alguém que estava por perto, sem nome.

## Trocar pela foto de verdade
`public/assets/ui/foto-amigos.png` é uma imagem de exemplo, montada com os desenhos do jogo por `python3 assets-src/telas/foto_exemplo.py`. Quando a foto existir, falta decidir com a Delciane onde ela fica, porque o repositório é público, e ter o "sim" por escrito de quem aparece. Depois, `PHOTO_CAPTION` passa a `null`, para tirar a legenda "Foto de exemplo".

## Conferir
`?debug=foto` começa nesta missão, com as anteriores feitas.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/data/photo.ts` | Falas, nomes na caixa e legenda |
| `src/config/photo.ts` | Lugares, distâncias e tempos |
| `src/scenes/worldPhoto.ts` | A missão no mapa: convite, pedido, pose e entrega |
| `src/ui/photoView.ts` | A foto na tela |
| `src/entities/Extra.ts`, `src/systems/extras.ts` | Figurante que anda até um lugar e volta (`goAlong`, `goBack`, `stepErrand`) |
