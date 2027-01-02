import type Phaser from 'phaser';
import { LATECOMERS } from '../config/call';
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
/** O público inteiro, a partir do lugar da Del. */
const CHEER_RANGE = 190;

/** Os figurantes do Largo. Só quem aparece na câmera é animado e desenhado. */
export class WorldExtras {
  private readonly people: Extra[];

  constructor(
    private readonly scene: Phaser.Scene,
    objects: readonly MapObject[],
    private readonly lightMap: LightMap,
  ) {
    this.people = readExtras(objects).map((data, index) => {
      const extra = new Extra(scene, data, index);
      this.light(extra);
      return extra;
    });
  }

  get extras(): readonly Extra[] {
    return this.people;
  }

  /** Todos, do mais perto de `point` para o mais longe. */
  nearestTo(point: Point): readonly Extra[] {
    return [...this.people].sort((a, b) => distance(a, point) - distance(b, point));
  }

  /** Quem dança na linha de `point` ou à frente dela, do mais perto para o mais longe. */
  audienceNear(point: Point): readonly Extra[] {
    return this.nearestTo(point).filter(({ dances, y }) => dances && y <= point.y + BESIDE_BELOW);
  }

  /** A praça enche: chega mais gente, e quem está em volta de `point` se anima. Devolve quem chegou. */
  fill(point: Point): readonly Extra[] {
    const arrived = LATECOMERS.map(({ x, y, person }, index) => {
      const extra = new Extra(
        this.scene,
        { x, y, person, pose: 'costas', dances: true, walkTo: null, photoTurn: null, isSeated: false, depth: y },
        this.people.length + index,
      );
      this.light(extra);
      return extra;
    });
    this.people.push(...arrived);
    for (const extra of this.people) {
      if (!extra.strolls && distance(extra, point) <= CHEER_RANGE) {
        extra.cheer();
      }
    }
    return arrived;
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
