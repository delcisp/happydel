# Dança no show

Estado: aprovado em 29/12/2026 (etapa 3 da sprint das missões).

## Regras
- Uma luz no chão marca o lugar, no meio do público (ponto `publico` do mapa). A até 26 px dela, **E** começa a dança.
- As luzes vêm das duas pontas da faixa e chegam à tecla na batida do Corta-Jaca, uma a cada duas batidas (cerca de 1,2 s). Setas, A/D ou, no celular, um toque em qualquer ponto daquela metade da tela.
- A folga é de cerca de 0,28 s antes e depois. Quatro acertos completam a sequência; errar ou perder uma luz não tira nada.
- São quatro sequências, e depois de cada uma alguém do público se vira para a Del e conta algo. A dança espera.
- No toque, a dança esconde o direcional, o postal e o som, e o botão E vai para o alto, longe do polegar.
- E ou Esc sai, menos depois do último acerto, e as sequências feitas ficam guardadas, também saindo durante a fala. A missão só conclui depois da quarta fala, e com a dica dela na tela.
- O ritmo é o de `stageBeats.ts`, pelo mesmo relógio que move a banda e o público. Sem o som, ou se o navegador não o liga, segue o relógio do jogo. Na pausa entre uma volta da música e outra, as luzes continuam.
- Durante a dança a câmera sobe para mostrar a banda, e volta para a fala.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/data/dance.ts` | Lados de cada sequência e as falas, iguais às de `GAME_DESIGN.md` |
| `src/config/dance.ts` | Distância, ritmo, folga e câmera |
| `src/systems/dance.ts` | Regras sem Phaser: batida, acerto, erro e luzes na faixa |
| `src/scenes/worldDance.ts` | Lugar, passos da Del, quem fala e a ordem das sequências |
| `src/ui/danceOverlay.ts` | Faixa, teclas e acertos |
| `src/ui/touchControls.ts` | As duas metades da tela no toque |
