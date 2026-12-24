import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';
import { PALETTE } from '../config/palette';
import type { Point, Rect } from '../systems/collision';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { fillPlate } from './shapes';

const GAP_ABOVE_HEAD = 4;
const PADDING_X = 5;
const PADDING_Y = 4;
const BODY_HEIGHT = PIXEL_TEXT_CAP_HEIGHT + PADDING_Y * 2;
const TAIL_HEIGHT = 3;
export const BALLOON_HEIGHT = BODY_HEIGHT + TAIL_HEIGHT;

/** Onde fica, na tela, a ponta de baixo do que aparece sobre uma cabeça, com a câmera em qualquer zoom. */
export function aboveHead(x: number, headY: number, camera: Rect): Point {
  const scale = GAME_WIDTH / camera.width;
  return {
    x: Math.round((x - camera.x) * scale),
    y: Math.round((headY - camera.y) * scale) - GAP_ABOVE_HEAD,
  };
}

/** Balão creme. A posição é a da ponta. */
export function createBalloon(scene: Phaser.Scene, line: string): Phaser.GameObjects.Container {
  const text = addPixelText(scene, 0, 0, line, PALETTE.uiWine);
  const width = Math.round(text.width) + PADDING_X * 2;
  const left = -Math.floor(width / 2);
  const top = -BALLOON_HEIGHT;
  text.setPosition(left + PADDING_X, top + PADDING_Y - PIXEL_TEXT_CAP_TOP);

  const shape = scene.add.graphics();
  const drawTail = (extra: number): void => {
    for (let row = 0; row < TAIL_HEIGHT; row++) {
      const half = TAIL_HEIGHT - 1 - row + extra;
      shape.fillRect(-half, -TAIL_HEIGHT + row, half * 2 + 1, 1);
    }
  };
  fillPlate(shape, left - 1, top - 1, width + 2, BODY_HEIGHT + 2, PALETTE.delHair);
  drawTail(1);
  fillPlate(shape, left, top, width, BODY_HEIGHT, PALETTE.delBag);
  drawTail(0);
  return scene.add.container(0, 0, [shape, text]).setVisible(false);
}
