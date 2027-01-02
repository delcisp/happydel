# Missão "A cúpula acendeu"

Estado: aguarda aprovação. Falas aprovadas pela Delciane em 02/01/2027, em `GAME_DESIGN.md`.

## Regras
- A cúpula acende na última fala do Marcos e não apaga mais, no mapa e na vista do telescópio. O show fica mais alto nas duas últimas falas.
- Uma luz no chão marca as quatro pessoas. A até 44 px, **E** chama: convite da Del, história, despedida.
- A história segue a ordem das chamadas, seja quem for a pessoa. A dica conta de 0 a 4.
- Esc antes da despedida não conta: a pessoa continua ali.
- Chamada, a pessoa anda até o público sem barrar a Del. Fora da tela, ela já aparece lá.
- Com a quarta, chegam mais nove pessoas (`LATECOMERS`), a plateia passa a pular no compasso, e o show toca 1,25 vez mais alto até a Del falar com o público.
- No ponto `publico`, **E** fala com quem dança ao lado, e a missão termina. Esc sai sem terminar.
- `?debug=cupula` começa nesta missão.

## Cuidados
- As quatro pessoas são figurantes do mapa, achados pelas coordenadas de `GUESTS`. Mudou um no mapa, mude lá; `tests/unit/call.test.ts` acusa. O mesmo teste confere caminhos, lugares livres e a passagem até o público.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/data/call.ts` | Falas |
| `src/config/call.ts` | Pessoas, caminhos, lugares e a luz da cúpula |
| `src/scenes/worldCall.ts` | Chamada, caminhada e a fala do público |
| `src/scenes/worldExtras.ts` | Enche a praça e anima a plateia |
| `assets-src/sprites/cupula/build.py` | A luz da cúpula, no mapa e no telescópio |
