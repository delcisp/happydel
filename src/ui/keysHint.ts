import type Phaser from 'phaser';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { WorldScene } from '../scenes/WorldScene';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';
import { isUsingTouch } from './touchControls';

const SCREEN_MARGIN = 4;
const PADDING_X = 6;
const PADDING_Y = 3;
const KEY_GAP = 1;
const WORD_GAP = 5;
const ARROW_KEYS = ['←', '↑', '↓', '→'];
const LETTER_KEYS = ['W', 'A', 'S', 'D'];
const FADE_MS = 600;

/** Teclas de andar no alto da tela, só até a Del dar os primeiros passos. */
export function createKeysHint(scene: Phaser.Scene): void {
  const frame = scene.add.graphics();
  const panel = scene.add.container(SCREEN_MARGIN, SCREEN_MARGIN, frame);

  let x = PADDING_X;
  const addKeys = (labels: readonly string[]): void => {
    for (const label of labels) {
      const key = createKeyCap(scene, x, PADDING_Y, label);
      panel.add(key.container);
      x += key.width + KEY_GAP;
    }
    x += WORD_GAP - KEY_GAP;
  };
  addKeys(ARROW_KEYS);
  const word = addPixelText(scene, x, PADDING_Y + 2 - PIXEL_TEXT_CAP_TOP, 'ou', PALETTE.whiteLight);
  panel.add(word);
  x += Math.round(word.width) + WORD_GAP;
  addKeys(LETTER_KEYS);

  const width = x - WORD_GAP + PADDING_X;
  fillPlate(frame, 0, 0, width, KEY_CAP_HEIGHT + PADDING_Y * 2, PALETTE.uiWine);

  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const update = (): void => {
    panel.setVisible(!isUsingTouch() && world.talk.conversation === null);
    if (world.getPlayer().isWalking) {
      stop();
      scene.tweens.add({
        targets: panel,
        alpha: 0,
        duration: FADE_MS,
        onComplete: () => panel.destroy(),
      });
    }
  };
  const stop = (): void => void scene.events.off('update', update);
  scene.events.on('update', update);
  scene.events.once('shutdown', stop);
}
