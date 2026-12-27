import type Phaser from 'phaser';
import { BAND_SHEET } from '../config/assets';
import { SCENE_KEYS } from '../config/sceneKeys';
import { BAND, bandFrame } from '../systems/band';
import { findPoint, type NamedPoint } from '../systems/mapObjects';
import type { SoundScene } from './SoundScene';

/** Rosa e âmbar dos refletores sobre a roupa e a pele. */
const STAGE_LIGHT = 0xffe2d6;
const SHADOW_ALPHA = 0.35;

/** A banda tocando no palco. Só anima: ninguém conversa com ela, e a Del não sobe ali. */
export class WorldBand {
  private readonly musicians: readonly Phaser.GameObjects.Sprite[];

  constructor(
    private readonly scene: Phaser.Scene,
    points: readonly NamedPoint[],
  ) {
    const stageOrder = findPoint(points, 'palco_ordem').y;
    this.musicians = BAND.map((name, row) => {
      const { x, y } = findPoint(points, `banda_${name}`);
      // Logo à frente do palco e atrás de quem está no chão ao lado dele; entre eles, vale a linha dos pés.
      const depth = stageOrder + (y - stageOrder) / 1000 + 0.5;
      const isSeated = name === 'baterista';
      if (!isSeated) {
        scene.add.ellipse(x, y - 1, 22, 6, 0x000000, SHADOW_ALPHA).setDepth(depth);
      }
      return scene.add
        .sprite(Math.round(x), Math.round(y), BAND_SHEET.key, bandFrame(row, 0))
        .setOrigin(0.5, 1)
        .setTint(STAGE_LIGHT)
        .setDepth(depth);
    });
  }

  update(): void {
    const { danceMs } = this.scene.scene.get<SoundScene>(SCENE_KEYS.sound);
    this.musicians.forEach((musician, row) => {
      musician.setFrame(bandFrame(row, danceMs));
    });
  }
}
