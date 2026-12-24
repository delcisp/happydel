# Interface

Estado: Etapa 4. A tela de título e o painel da etapa são técnicos, não arte final. O que vale para as próximas etapas é a fonte, as placas e a direção visual.

## Direção visual
- **Placas vinho e molduras finas**, como na ficha aprovada da Del: a placa do título fica por cima da borda da moldura.
- **Ondas do calçamento** do Largo como motivo: no chão da tela de título e na cauda do "y" do letreiro.
- **Noite com luz quente:** azul-marinho em volta e uma poça de luz no centro. Sem neon e sem degradê; a passagem de tom é feita pedra a pedra.
- Só cores de `PALETTE`. Tudo em pixels inteiros de 480 × 270.

## Arquivos (`src/ui`)
| Arquivo | O que faz |
| --- | --- |
| `pixelFont.ts` | Fonte do jogo e `addPixelText` |
| `shapes.ts` | `fillPlate` (placa) e `createKeyCap` (tecla) |
| `titleLogo.ts` | Letreiro "HappyDel" |
| `wavePaving.ts` | Calçamento em ondas |
| `titleScreen.ts` | Tela de título |
| `privacyLink.ts` | "Privacidade" na tela de título: abre `public/privacidade.html` em outra aba, por clique ou tecla P |
| `testHud.ts` | Painel com a etapa e as teclas |
| `talkOverlay.ts` | Indicador da tecla E, balões "Oi!" e abertura da caixa (ver `conversas.md`) |
| `dialogueBox.ts` | Caixa de conversa |
| `mapLabels.ts` | Nomes dos lugares no mapa, só com `?debug=nomes` |

Não há imagens: tudo é desenhado por código. `public/assets/ui` continua sem uso.

## Fonte
Desenhada para o jogo. Maiúsculas com 7 pixels de altura, largura variável, 14 pixels entre linhas.

```ts
addPixelText(scene, x, y, 'É aqui?', PALETTE.whiteLight).setMaxWidth(400);
```
- `x` e `y` inteiros; não mudar a escala do texto. `PIXEL_TEXT_CAP_TOP` ajuda a alinhar: o topo das maiúsculas fica 3 pixels abaixo de `y`.
- Caracteres: A–Z, a–z, 0–9, `á à â ã é ê í ó ô õ ú ü ç ñ` e maiúsculas, `. , ! ? : ; ' " “ ” ‘ ’ … · - – — / ( ) + % & $ @ # * = º ª ← → ↑ ↓`.
- **Caractere fora da lista não aparece**, sem aviso. Para incluir, desenhe em `GLYPH_SHEETS` ou combine em `ACCENTED`.
- Todas as falas já aprovadas em `GAME_DESIGN.md` foram conferidas: nenhuma usa caractere que falte.

## Painel da etapa
A `UIScene` tem câmera própria (`useScreenCamera`): a interface é sempre desenhada em 480 × 270 e não muda quando a câmera do mapa se afasta.

O painel é uma faixa no alto à esquerda. Quando a Del chega perto dele, nos cantos do mundo, o painel passa para baixo, e vice-versa. Assim nunca cobre a Del. Ele some durante as conversas. Por isso `testHud.ts` lê a posição na `WorldScene`; é provisório, para as entregas de teste.
