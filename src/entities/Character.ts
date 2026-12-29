import Phaser from 'phaser';
import type { SpriteSheetAsset } from '../config/assets';

/** No quadro de todos os personagens, a coluna do eixo dos pés e a linha logo abaixo deles. */
const FEET_X = 16;
/** Espelhado, o eixo passa para a coluna 15 do quadro de 32. */
const MIRRORED_FEET_X = 15;
export const FEET_Y = 55;

/** Meia largura de cada linha da sombra, de cima para baixo; a do meio é a última dos pés. */
const SHADOW_HALF_WIDTHS = [5, 8, 9, 8, 5];
const SHADOW_TOP = -3;
const SHADOW_ALPHA = 0.45;

/** Primeira linha do quadro com desenho: o alto do cabelo. Medir evita repetir cada altura no código. */
export function findHeadRow(scene: Phaser.Scene, sheet: SpriteSheetAsset, frame: number): number {
  for (let row = 0; row < FEET_Y; row++) {
    for (let column = 0; column < sheet.frameWidth; column++) {
      if ((scene.textures.getPixelAlpha(column, row, sheet.key, frame) ?? 0) > 0) {
        return row;
      }
    }
  }
  return 0;
}

/** Figura com sombra. A posição do objeto é a dos pés, e a profundidade, a linha do chão. */
export class Character extends Phaser.GameObjects.Container {
  protected readonly sprite: Phaser.GameObjects.Sprite;

  constructor(scene: Phaser.Scene, x: number, y: number, sheet: string, frame: number) {
    super(scene, x, y);

    const shadow = scene.add.graphics().fillStyle(0x000000, SHADOW_ALPHA);
    SHADOW_HALF_WIDTHS.forEach((half, row) => {
      shadow.fillRect(-half, SHADOW_TOP + row, half * 2 + 1, 1);
    });
    this.sprite = scene.add.sprite(0, 0, sheet, frame).setDisplayOrigin(FEET_X, FEET_Y);

    this.add([shadow, this.sprite]);
    scene.add.existing(this);
    this.setDepth(y);
  }

  get light(): number {
    return this.sprite.tint;
  }

  /** Multiplica as cores da figura por `color`; a sombra não muda. */
  setLight(color: number): void {
    this.sprite.setTint(color);
  }

  /** Espelha um desenho voltado para a direita, sem tirar os pés do lugar. */
  protected faceSide(isLeft: boolean): void {
    this.sprite.setFlipX(isLeft).setDisplayOrigin(isLeft ? MIRRORED_FEET_X : FEET_X, FEET_Y);
  }
}
