# Interface

Estado: Etapa 8. A tela inicial foi aprovada pela Delciane em 24/12/2026. Os botões de toque foram aprovados em 27/12/2026. O que vale para as próximas etapas é a fonte, as placas e a direção visual.

## Direção visual
- **Placas vinho e molduras finas**, como na ficha aprovada da Del: a placa do título fica por cima da borda da moldura.
- **Ondas do calçamento** do Largo como motivo: no chão da tela inicial.
- **Noite com luz quente:** azul-marinho em volta e uma poça de luz no centro. Sem neon e sem degradê; a passagem de tom é feita pedra a pedra.
- Só cores de `PALETTE`. Tudo em pixels inteiros de 480 × 270.

## Arquivos (`src/ui`)
| Arquivo | O que faz |
| --- | --- |
| `pixelFont.ts` | Fonte do jogo e `addPixelText` |
| `shapes.ts` | `fillPlate` (placa) e `createKeyCap` (tecla) |
| `titleLogo.ts` | Letreiro "HappyDel" |
| `titleScreen.ts` | Tela inicial: fundo, Del de frente, textos, Jogar (Enter ou clique) e Controles |
| `controlsPanel.ts` | Painel de controles da tela inicial: C abre e fecha; Enter, Esc e clique fecham |
| `soundIcon.ts` | Alto-falante do canto (ver `audio.md`) |
| `privacyLink.ts` | "Privacidade" na tela de título: abre `public/privacidade.html` em outra aba, por clique ou tecla P |
| `keysHint.ts` | Teclas de andar, só até a Del dar os primeiros passos; não aparece em tela de toque |
| `missionHint.ts` | Dica do passo da missão e aviso de missão cumprida, no alto à direita; some na conversa, no telescópio, na dança e na foto |
| `touchControls.ts` | Direcional, E, postal e som para tela de toque (ver "Celular") |
| `talkOverlay.ts` | Indicador da tecla E, balões "Oi!" e abertura da caixa (ver `conversas.md`) |
| `balloon.ts` | Balão creme do "Oi!" e das chamadas |
| `danceOverlay.ts` | Faixa das luzes na dança (ver `show.md`) |
| `photoView.ts` | A foto com os amigos na tela (ver `foto.md`) |
| `pageNotice.ts` | Avisos por cima do jogo: falha na carga e tela parada. Os textos ficam em `index.html`, e `public/aviso.js` cuida do que acontece antes de o jogo chegar |
| `callOverlay.ts`, `telescopeView.ts`, `postcard.ts` | Ver `novidades.md` |
| `dialogueBox.ts` | Caixa de conversa |
| `mapLabels.ts` | Nomes dos lugares no mapa, só com `?debug=nomes` |

As imagens são a foto de exemplo (ver `foto.md`) e o fundo da tela inicial, `public/assets/ui/titulo-fundo.png`, gerado por `python3 assets-src/telas/titulo.py` com as peças do mapa. O resto é desenhado por código.

## Fonte
Desenhada para o jogo. Maiúsculas com 7 pixels de altura, largura variável, 14 pixels entre linhas.

```ts
addPixelText(scene, x, y, 'É aqui?', PALETTE.whiteLight).setMaxWidth(400);
```
- `x` e `y` inteiros; não mudar a escala do texto (só a palavra "Jogar" da tela inicial usa o dobro). `PIXEL_TEXT_CAP_TOP` ajuda a alinhar: o topo das maiúsculas fica 3 pixels abaixo de `y`.
- Caracteres: A–Z, a–z, 0–9, `á à â ã é ê í ó ô õ ú ü ç ñ` e maiúsculas, `. , ! ? : ; ' " “ ” ‘ ’ … · - – — / ( ) + % & $ @ # * = º ª ← → ↑ ↓`.
- **Caractere fora da lista não aparece**, sem aviso. Para incluir, desenhe em `GLYPH_SHEETS` ou combine em `ACCENTED`.
- Todas as falas já aprovadas em `GAME_DESIGN.md` foram conferidas: nenhuma usa caractere que falte.

## Câmera da interface
A `UIScene` tem câmera própria (`useScreenCamera`): a interface é sempre desenhada em 480 × 270 e não muda quando a câmera do mapa se afasta.

## Celular
Pedido da Delciane em 27/12/2026. Joga-se com o celular deitado; em pé, aparece "Vire o celular de lado para jogar." No tablet com a tela dividida, dá para jogar em pé.
- Os botões aparecem em aparelho de toque, ou depois do primeiro toque na tela, e somem com o teclado ou o mouse. O desenho fica no CSS de `index.html`.
- O dedo pode deslizar de um lado para outro do direcional sem soltar.
- Se o celular tirar o dedo sem avisar, o próximo toque em qualquer lugar solta o direcional (BUG-35).
- Na conversa os botões somem: um toque na caixa encerra, e um toque na escolha responde.
- Com o telescópio aberto ficam só E, postal e som.
- Durante a pose e com a foto na tela, o direcional some.
- Na dança fica só o E, no alto, e cada metade da tela vale por um lado (ver `show.md`).
