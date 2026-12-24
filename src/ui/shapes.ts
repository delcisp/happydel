import type Phaser from 'phaser';
import { hexToNumber, PALETTE } from '../config/palette';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';

/** Retângulo cheio com cantos em degrau, como as placas da ficha da Del. */
export function fillPlate(
  graphics: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): void {
  graphics
    .fillStyle(hexToNumber(color))
    .fillRect(x + 2, y, width - 4, height)
    .fillRect(x + 1, y + 1, width - 2, height - 2)
    .fillRect(x, y + 2, width, height - 4);
}

/** Retângulo cheio sem o pixel de cada canto, para peças pequenas. */
function fillKeyShape(
  graphics: Phaser.GameObjects.Graphics,
  y: number,
  width: number,
  color: string,
): void {
  graphics
    .fillStyle(hexToNumber(color))
    .fillRect(1, y, width - 2, KEY_FACE_HEIGHT)
    .fillRect(0, y + 1, width, KEY_FACE_HEIGHT - 2);
}

const KEY_PADDING_X = 3;
const KEY_PADDING_Y = 2;
const KEY_DEPTH = 2;
const KEY_FACE_HEIGHT = PIXEL_TEXT_CAP_HEIGHT + KEY_PADDING_Y * 2;

export const KEY_CAP_HEIGHT = KEY_FACE_HEIGHT + KEY_DEPTH;

export interface KeyCap {
  readonly container: Phaser.GameObjects.Container;
  readonly width: number;
  /** Afunda ou solta a tecla em 1 pixel. */
  setPressed(pressed: boolean): void;
}

/** Tecla creme com letra vinho. `x` e `y` são o canto superior esquerdo. */
export function createKeyCap(scene: Phaser.Scene, x: number, y: number, label: string): KeyCap {
  const text = addPixelText(
    scene,
    KEY_PADDING_X,
    KEY_PADDING_Y - PIXEL_TEXT_CAP_TOP,
    label,
    PALETTE.uiWine,
  );
  const width = Math.round(text.width) + KEY_PADDING_X * 2;

  const base = scene.add.graphics();
  fillKeyShape(base, KEY_DEPTH, width, PALETTE.theatrePink);
  const faceShape = scene.add.graphics();
  fillKeyShape(faceShape, 0, width, PALETTE.delBag);
  const face = scene.add.container(0, 0, [faceShape, text]);

  return {
    container: scene.add.container(x, y, [base, face]),
    width,
    setPressed: (pressed) => face.setY(pressed ? 1 : 0),
  };
}

/** Área clicável, com a mão no cursor. Só vale o botão esquerdo, ou o toque, apertado e solto nela. */
export function addClickZone(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  onClick: () => void,
): Phaser.GameObjects.Zone {
  let isPressed = false;
  return scene.add
    .zone(x, y, width, height)
    .setOrigin(0)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      isPressed = pointer.button === 0;
    })
    .on('pointerout', () => {
      isPressed = false;
    })
    .on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (isPressed && pointer.button === 0) {
        onClick();
      }
      isPressed = false;
    });
}
