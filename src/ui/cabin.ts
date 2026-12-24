import Phaser from 'phaser';
import { CABIN_FACE_SHEET, CABIN_SHEET } from '../config/assets';
import { MOUTH_FRAME_MS } from '../config/opening';
import { hexToNumber, PALETTE } from '../config/palette';
import type { OpeningView } from './openingView';

/** Canto do rosto na imagem, como em `assets-src/sprites/cabine/build.py`. */
const FACE_X = 275;
const FACE_Y = 78;
const FACE_COLUMNS = 3;

const BREATH_MS = 900;
/** Uma piscada a cada `BLINK_EVERY_MS`, com os olhos fechados por `BLINK_MS`. */
const BLINK_EVERY_MS = 2300;
const BLINK_MS = 130;
/** Colunas do rosto enquanto ela fala. */
const TALK_COLUMNS = [2, 1, 2, 0] as const;

/** Postes que aparecem pelos vidros: centro e raio do brilho. */
const LAMPS = [
  { x: 406, y: 61, radius: 17 },
  { x: 257, y: 92, radius: 9 },
] as const;
const LAMP_FLICKER_MS = 160;
const LAMP_ALPHAS = [0.1, 0.13, 0.11, 0.14, 0.12, 0.06, 0.13] as const;

/** A Del no banco de trás, em tela cheia: respira, pisca e fala. */
export class Cabin implements OpeningView {
  private readonly container: Phaser.GameObjects.Container;
  private readonly picture: Phaser.GameObjects.Image;
  private readonly face: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Graphics;
  private elapsedMs = 0;

  constructor(scene: Phaser.Scene) {
    this.picture = scene.add.image(0, 0, CABIN_SHEET.key, 0).setOrigin(0);
    this.face = scene.add.image(FACE_X, FACE_Y, CABIN_FACE_SHEET.key, 0).setOrigin(0);
    this.glow = scene.add
      .graphics()
      .fillStyle(hexToNumber(PALETTE.lampLight))
      .setBlendMode(Phaser.BlendModes.ADD);
    for (const { x, y, radius } of LAMPS) {
      this.glow.fillCircle(x, y, radius).fillCircle(x, y, Math.round(radius * 0.6));
    }
    this.container = scene.add.container(0, 0, [this.picture, this.face, this.glow]);
    this.step(0, false);
  }

  step(elapsedMs: number, isDelTalking: boolean): void {
    this.elapsedMs += elapsedMs;
    const breath = Math.floor(this.elapsedMs / BREATH_MS) % 2;
    const mouth = isDelTalking ? (cycle(TALK_COLUMNS, this.elapsedMs / MOUTH_FRAME_MS) ?? 0) : 0;
    const isBlinking = this.elapsedMs % BLINK_EVERY_MS > BLINK_EVERY_MS - BLINK_MS;
    this.picture.setFrame(breath);
    this.face.setY(FACE_Y + breath).setFrame(mouth + (isBlinking ? FACE_COLUMNS : 0));
    this.glow.setAlpha(cycle(LAMP_ALPHAS, this.elapsedMs / LAMP_FLICKER_MS));
  }

  destroy(): void {
    this.container.destroy();
  }
}

function cycle(values: readonly number[], position: number): number | undefined {
  return values[Math.floor(position) % values.length];
}
