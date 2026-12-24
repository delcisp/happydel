import Phaser from 'phaser';
import { DEL_SHEET } from '../config/assets';
import {
  sheetFrame,
  stepWalk,
  type Direction,
  type WalkBounds,
  type WalkState,
} from '../systems/walk';

/** Altura da figura, dos pés ao topo do cabelo. */
export const DEL_HEIGHT = 46;

/** No quadro, a coluna do eixo dos pés e a linha logo abaixo deles. */
const FEET_X = 16;
const FEET_Y = 55;

/** Meia largura de cada linha da sombra, de cima para baixo; a do meio é a última dos pés. */
const SHADOW_HALF_WIDTHS = [5, 8, 9, 8, 5];
const SHADOW_TOP = -3;
const SHADOW_ALPHA = 0.45;

/** A Del no mundo. A posição do objeto é a dos pés, sempre em pixel inteiro. */
export class Del extends Phaser.GameObjects.Container {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private walk: WalkState;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.walk = { x, y, direction: 'down', isWalking: false, walkedPx: 0, idleMs: 0 };

    const shadow = scene.add.graphics().fillStyle(0x000000, SHADOW_ALPHA);
    SHADOW_HALF_WIDTHS.forEach((half, row) => {
      shadow.fillRect(-half, SHADOW_TOP + row, half * 2 + 1, 1);
    });
    this.sprite = scene.add
      .sprite(0, 0, DEL_SHEET.key, sheetFrame(this.walk))
      .setDisplayOrigin(FEET_X, FEET_Y);

    this.add([shadow, this.sprite]);
    scene.add.existing(this);
  }

  get direction(): Direction {
    return this.walk.direction;
  }

  get isWalking(): boolean {
    return this.walk.isWalking;
  }

  step(pressed: Direction | null, elapsedMs: number, bounds: WalkBounds): void {
    this.walk = stepWalk(this.walk, pressed, elapsedMs, bounds);
    // A fração fica em `walk`; desenhar em pixel inteiro evita tremor em relação à câmera.
    this.setPosition(Math.round(this.walk.x), Math.round(this.walk.y));
    this.sprite.setFrame(sheetFrame(this.walk));
  }
}
