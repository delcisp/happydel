import type Phaser from 'phaser';
import { Extra } from '../entities/Extra';
import type { Point, Rect } from '../systems/collision';
import { isInView, readExtras } from '../systems/extras';
import { lightAt, type LightMap } from '../systems/light';
import type { MapObject } from '../systems/mapObjects';

/** Os figurantes do Largo. Só quem aparece na câmera é animado e desenhado. */
export class WorldExtras {
  readonly extras: readonly Extra[];

  constructor(
    private readonly scene: Phaser.Scene,
    objects: readonly MapObject[],
    private readonly lightMap: LightMap,
  ) {
    this.extras = readExtras(objects).map((data, index) => {
      const extra = new Extra(scene, data, index);
      this.light(extra);
      return extra;
    });
  }

  /** Chamar depois do passo da Del e da câmera. */
  update(elapsedMs: number, del: Point, view: Rect): void {
    for (const extra of this.extras) {
      extra.step(del, elapsedMs);
      const isVisible = isInView(extra, view);
      extra.setVisible(isVisible);
      if (isVisible) {
        extra.animate(this.scene.time.now);
        if (extra.strolls) {
          this.light(extra);
        }
      }
    }
  }

  private light(extra: Extra): void {
    extra.setLight(lightAt(this.lightMap, extra.x, extra.y));
  }
}
