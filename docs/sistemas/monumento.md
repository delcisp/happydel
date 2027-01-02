# Missão do monumento

Estado: aguarda aprovação. Falas aprovadas pela Delciane em 02/01/2027, em `GAME_DESIGN.md`.

## Regras
- Só vale no passo dela, depois do Marcos. Uma luz no chão marca cada lado com barco apagado.
- A até 40 px do ponto, **E** abre a pista com duas respostas. Na primeira vez, a abertura vem antes.
- Certo: o barco acende e fica aceso; vêm a fala do monumento e a lembrança da Del. Errado: a pista volta.
- Esc sai da abertura e da pista. Depois do acerto, só passa a fala: o barco já conta.
- A ordem é livre. Com os quatro acesos, a missão termina, o monumento pergunta pelos amigos e a dica chama para os amigos.
- No toque, vale a resposta tocada, sem marcar antes.
- Enquanto o monumento fala do barco, a foto real dele aparece à direita (`BOAT_PHOTOS`). São recortes de fotos da Delciane, sem ninguém e sem a placa com o nome, que daria a resposta. Faltam Europa e Ásia.
- Nas fotos dela, as placas do monumento mostram América e África lado a lado, como estão no jogo.
- Atrás do monumento, ele fica transparente para a Del não sumir.
- **Provisório:** qual barco fica em cada lado (`BOAT_POINTS`), até a Delciane confirmar.
- `?debug=monumento` começa nesta missão.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/data/monument.ts` | Falas, respostas e o lado de cada barco |
| `src/ui/boatPhoto.ts`, `src/ui/pagePicture.ts` | A foto do barco, por cima do canvas para não virar borrão |
| `src/config/monument.ts` | Alcance e onde a luz aparece |
| `src/scenes/worldMonument.ts` | Pista, resposta, luzes e o fim |
| `assets-src/sprites/barcos/build.py` | Os quatro retratos dos barcos e o da estátua |
