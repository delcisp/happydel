import type Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import { Extra } from '../entities/Extra';
import type { Point, Rect } from '../systems/collision';
import { isInView, readExtras } from '../systems/extras';
import { lightAt, type LightMap } from '../systems/light';
import type { MapObject } from '../systems/mapObjects';
import { distance } from '../systems/talk';
import type { SoundScene } from './SoundScene';

/** Até quantos pixels abaixo do ponto alguém ainda está ao lado dele. */
const BESIDE_BELOW = 8;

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

  /** Quem dança ao lado de `point` ou à frente dele, do mais perto para o mais longe. */
  dancersNear(point: Point, count: number): readonly Extra[] {
    return this.extras
      .filter(({ dances, y }) => dances && y <= point.y + BESIDE_BELOW)
      .sort((a, b) => distance(a, point) - distance(b, point))
      .slice(0, count);
  }

  /** Quem está em pé, parado e sem dançar perto de `point`. */
  standingNear(point: Point, range: number): readonly Extra[] {
    return this.extras.filter(
      (extra) =>
        !extra.strolls && !extra.isSeated && !extra.dances && distance(extra, point) <= range,
    );
  }

  /** Chamar depois do passo da Del e da câmera. */
  update(elapsedMs: number, del: Point, view: Rect): void {
    const { danceMs } = this.scene.scene.get<SoundScene>(SCENE_KEYS.sound);
    for (const extra of this.extras) {
      extra.step(del, elapsedMs);
      const isVisible = isInView(extra, view);
      extra.setVisible(isVisible);
      if (isVisible) {
        extra.animate(this.scene.time.now, danceMs);
        if (extra.isMoving) {
          this.light(extra);
        }
      }
    }
  }

  private light(extra: Extra): void {
    extra.setLight(lightAt(this.lightMap, extra.x, extra.y));
  }
}
