import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { createKeyCap, fillPlate } from './shapes';

const WIDTH = 246;
const HEIGHT = 142;
const X = (GAME_WIDTH - WIDTH) / 2;
const Y = 79;
const PADDING_X = 14;
const FIRST_ROW_Y = 30;
const ROW_HEIGHT = 18;
const KEYS_X = 113;

/** Cada linha: o que a Del faz e as teclas; texto em minúscula é ligação, não tecla. */
const ROWS: readonly (readonly [string, readonly string[]])[] = [
  ['Andar', ['←', '↑', '↓', '→', 'ou', 'W', 'A', 'S', 'D']],
  ['Conversar', ['E']],
  ['Escolher resposta', ['←', '→', 'e', 'E']],
  ['Sair da conversa', ['Esc']],
  ['Salvar postal', ['P']],
  ['Tirar o som', ['M']],
];

export interface ControlsPanel {
  isOpen(): boolean;
  open(): void;
  close(): void;
}

/** Painel de controles da tela inicial. A tecla C abre e fecha; Esc e clique fecham. */
export function createControlsPanel(scene: Phaser.Scene): ControlsPanel {
  const panel = scene.add.container(0, 0).setVisible(false);
  // Cobre a tela: enquanto o painel está aberto, os botões de trás não recebem clique.
  const veil = scene.add
    .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, hexToNumber(PALETTE.nightSky), 0.6)
    .setOrigin(0)
    .setInteractive();
  const plate = scene.add.graphics();
  fillPlate(plate, X - 2, Y - 2, WIDTH + 4, HEIGHT + 4, PALETTE.delHair);
  fillPlate(plate, X - 1, Y - 1, WIDTH + 2, HEIGHT + 2, PALETTE.titlePink);
  fillPlate(plate, X, Y, WIDTH, HEIGHT, PALETTE.uiWine);
  const title = addPixelText(scene, 0, Y + 10 - PIXEL_TEXT_CAP_TOP, 'Controles', PALETTE.titlePink);
  title.setX(Math.round((GAME_WIDTH - title.width) / 2));
  panel.add([veil, plate, title]);

  ROWS.forEach(([action, keys], index) => {
    const y = Y + FIRST_ROW_Y + index * ROW_HEIGHT;
    const textY = y + 2 - PIXEL_TEXT_CAP_TOP;
    panel.add(addPixelText(scene, X + PADDING_X, textY, action, PALETTE.whiteLight));
    let x = X + KEYS_X;
    for (const label of keys) {
      if (label === 'ou' || label === 'e') {
        const word = addPixelText(scene, x + 4, textY, label, PALETTE.whiteLight);
        panel.add(word);
        x += Math.round(word.width) + 9;
      } else {
        const key = createKeyCap(scene, x, y, label);
        panel.add(key.container);
        x += key.width + 1;
      }
    }
  });

  const isOpen = (): boolean => panel.visible;
  const open = (): void => void panel.setVisible(true);
  const close = (): void => void panel.setVisible(false);
  veil.on('pointerup', close);
  scene.input.keyboard?.on('keydown-ESC', close);
  scene.input.keyboard?.on('keydown-C', (event: KeyboardEvent) => {
    if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
      panel.setVisible(!panel.visible);
    }
  });
  return { isOpen, open, close };
}
