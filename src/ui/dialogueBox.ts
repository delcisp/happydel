import type Phaser from 'phaser';
import type { SpriteSheetAsset } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { isLastPage, type Conversation } from '../systems/talk';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { addClickZone, createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';

/** Quadro da folha e a linha em que começa a cabeça de quem fala. */
export interface Portrait {
  readonly sheet: SpriteSheetAsset;
  readonly frame: number;
  readonly headRow: number;
}

const MARGIN = 6;
const PADDING = 9;
const HEIGHT = 84;
const WIDTH = GAME_WIDTH - MARGIN * 2;
const TOP = GAME_HEIGHT - MARGIN - HEIGHT;

/** Recorte do sprite, em pixels dele, ampliado em número inteiro. */
const PORTRAIT_CROP = 32;
const PORTRAIT_SCALE = 2;
const PORTRAIT_SIZE = PORTRAIT_CROP * PORTRAIT_SCALE;
const PORTRAIT_HEADROOM = 2;

const TEXT_X = MARGIN + PADDING + PORTRAIT_SIZE + 10;
/** Largura das linhas da fala e da fileira de escolhas. */
export const DIALOGUE_TEXT_WIDTH = MARGIN + WIDTH - PADDING - TEXT_X;
/** Linhas de fala que cabem acima das escolhas. */
export const DIALOGUE_MAX_LINES = 2;
const NAME_Y = TOP + PADDING + 1;
const LINE_Y = NAME_Y + 16;

const CHOICE_HEIGHT = 17;
const CHOICE_Y = TOP + HEIGHT - PADDING - CHOICE_HEIGHT;
/** Quanto a área de toque passa do desenho, para cima; para baixo, vai até o fim da caixa. */
const CHOICE_TOUCH_ABOVE = 6;
const CHOICE_GAP = 6;
const CHOICE_TEXT_X = 13;
const CHOICE_PADDING_RIGHT = 6;
/** Espaço que uma escolha ocupa além do texto, com o vão até a próxima. */
export const CHOICE_CHROME = CHOICE_TEXT_X + CHOICE_PADDING_RIGHT + CHOICE_GAP;

/** Caixa de conversa embaixo da tela. `onChoose` recebe a posição da escolha tocada; sem escolhas, 0. */
export function createDialogueBox(
  scene: Phaser.Scene,
  conversation: Conversation,
  portrait: Portrait,
  onChoose: (index: number) => void,
): Phaser.GameObjects.Container {
  const { talk, page, selected } = conversation;
  const spoken = [talk.line, ...(talk.more ?? [])];
  const choices = isLastPage(conversation) ? talk.choices : [];
  const frame = scene.add.graphics();
  fillPlate(frame, MARGIN - 1, TOP - 1, WIDTH + 2, HEIGHT + 2, PALETTE.delHair);
  fillPlate(frame, MARGIN, TOP, WIDTH, HEIGHT, PALETTE.theatrePink);
  fillPlate(frame, MARGIN + 1, TOP + 1, WIDTH - 2, HEIGHT - 2, PALETTE.uiWine);

  const line = addPixelText(scene, TEXT_X, LINE_Y - PIXEL_TEXT_CAP_TOP, spoken[page] ?? '', PALETTE.whiteLight);
  const box = scene.add.container(0, 0, [
    frame,
    ...createPortrait(scene, portrait),
    addPixelText(scene, TEXT_X, NAME_Y - PIXEL_TEXT_CAP_TOP, talk.name, PALETTE.lampLight),
    line.setMaxWidth(DIALOGUE_TEXT_WIDTH),
  ]);

  if (choices.length === 0) {
    const key = createKeyCap(scene, 0, 0, 'E');
    key.container.setPosition(
      MARGIN + WIDTH - PADDING - key.width,
      TOP + HEIGHT - PADDING - KEY_CAP_HEIGHT,
    );
    // Sem escolhas, um toque em qualquer parte da caixa passa a fala ou encerra a conversa.
    box.add([key.container, addClickZone(scene, MARGIN, TOP, WIDTH, HEIGHT, () => onChoose(0))]);
  }
  if (spoken.length > 1) {
    const count = addPixelText(scene, 0, NAME_Y - PIXEL_TEXT_CAP_TOP, `${page + 1}/${spoken.length}`, PALETTE.lampLight);
    box.add(count.setX(MARGIN + WIDTH - PADDING - Math.round(count.width)));
  }
  let x = TEXT_X;
  choices.forEach((choice, index) => {
    const { parts, width } = createChoice(scene, x, choice, index === selected, () => onChoose(index));
    box.add(parts);
    x += width + CHOICE_GAP;
  });
  return box;
}

function createPortrait(
  scene: Phaser.Scene,
  { sheet, frame, headRow }: Portrait,
): Phaser.GameObjects.GameObject[] {
  const x = MARGIN + PADDING;
  const y = TOP + (HEIGHT - PORTRAIT_SIZE) / 2;
  const back = scene.add
    .graphics()
    .fillStyle(hexToNumber(PALETTE.delBag))
    .fillRect(x - 1, y - 1, PORTRAIT_SIZE + 2, PORTRAIT_SIZE + 2)
    .fillStyle(hexToNumber(PALETTE.nightShadow))
    .fillRect(x, y, PORTRAIT_SIZE, PORTRAIT_SIZE);
  const cropX = (sheet.frameWidth - PORTRAIT_CROP) / 2;
  const cropY = headRow - PORTRAIT_HEADROOM;
  const head = scene.add
    .image(x - cropX * PORTRAIT_SCALE, y - cropY * PORTRAIT_SCALE, sheet.key, frame)
    .setOrigin(0)
    .setScale(PORTRAIT_SCALE)
    .setCrop(cropX, cropY, PORTRAIT_CROP, PORTRAIT_CROP);
  return [back, head];
}

function createChoice(
  scene: Phaser.Scene,
  x: number,
  label: string,
  isSelected: boolean,
  onChoose: () => void,
): { parts: Phaser.GameObjects.GameObject[]; width: number } {
  const color = isSelected ? PALETTE.uiWine : PALETTE.delBag;
  const textY = CHOICE_Y + (CHOICE_HEIGHT - PIXEL_TEXT_CAP_HEIGHT) / 2 - PIXEL_TEXT_CAP_TOP;
  const text = addPixelText(scene, x + CHOICE_TEXT_X, textY, label, color);
  const width = CHOICE_TEXT_X + Math.round(text.width) + CHOICE_PADDING_RIGHT;

  const plate = scene.add.graphics();
  fillPlate(plate, x, CHOICE_Y, width, CHOICE_HEIGHT, isSelected ? PALETTE.delBag : PALETTE.delHair);
  // Setinha para a direita, em quatro colunas.
  const middle = CHOICE_Y + (CHOICE_HEIGHT - 1) / 2;
  plate.fillStyle(hexToNumber(color));
  [3, 2, 1, 0].forEach((half, column) => {
    plate.fillRect(x + 5 + column, middle - half, 1, half * 2 + 1);
  });

  // Mais alta que o desenho: em celular pequeno, 17 pixels são pouco para o dedo.
  const zoneTop = CHOICE_Y - CHOICE_TOUCH_ABOVE;
  const zone = addClickZone(scene, x, zoneTop, width, TOP + HEIGHT - zoneTop, onChoose);
  return { parts: [plate, text, zone], width };
}
