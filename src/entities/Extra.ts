import type Phaser from 'phaser';
import { EXTRA_SHEET } from '../config/assets';
import { feetBodyAt, type Point, type Rect } from '../systems/collision';
import {
  standingFrame,
  startStroll,
  stepStroll,
  strollFrame,
  type ExtraData,
  type StrollPath,
  type StrollState,
} from '../systems/extras';
import { Character } from './Character';

/**
 * O corpo de quem anda é guardado em 1/16 de pixel. Essa fração é exata no computador, então a
 * conta de "encostada" da Del não erra; e, sem arredondar para o pixel, ela segue atrás dele sem
 * alternar entre andar e parar.
 */
const BODY_STEPS_PER_PX = 16;

/** Figurante: dança, respira ou passeia. Nunca conversa. `index` é a ordem dele no mapa. */
export class Extra extends Character {
  private readonly path: StrollPath | null;
  private stroll: StrollState | null;
  private readonly movingBody: { x: number; y: number; width: number; height: number };

  constructor(
    scene: Phaser.Scene,
    private readonly extra: ExtraData,
    private readonly index: number,
  ) {
    const { x, y, pose, walkToX } = extra;
    super(scene, x, y, EXTRA_SHEET.key, standingFrame(extra, index, 0));
    this.movingBody = { ...feetBodyAt(extra) };
    this.path =
      walkToX === null ? null : { y, minX: Math.min(x, walkToX), maxX: Math.max(x, walkToX) };
    this.stroll = walkToX === null ? null : startStroll({ x, walkToX });
    this.animate(0);
    if (!this.stroll) {
      this.faceSide(pose === 'esquerda');
    }
  }

  get strolls(): boolean {
    return this.stroll !== null;
  }

  /** Quadro mostrado agora, na folha. */
  get frameIndex(): number {
    return Number(this.sprite.frame.name);
  }

  /** O que a Del contorna. É sempre o mesmo objeto e acompanha a posição. */
  get feetBody(): Rect {
    return this.movingBody;
  }

  /** Anda, se for de andar. Vale também fora da tela. */
  step(del: Point, elapsedMs: number): void {
    if (!this.stroll || !this.path) {
      return;
    }
    this.stroll = stepStroll(this.stroll, this.path, del, elapsedMs);
    const { x } = this.stroll;
    this.setX(Math.round(x));
    this.movingBody.x = feetBodyAt({
      x: Math.round(x * BODY_STEPS_PER_PX) / BODY_STEPS_PER_PX,
      y: this.y,
    }).x;
  }

  animate(timeMs: number): void {
    if (this.stroll) {
      this.sprite.setFrame(strollFrame(this.stroll, this.extra.person, this.index, timeMs));
      this.faceSide(this.stroll.direction === 'left');
    } else {
      this.sprite.setFrame(standingFrame(this.extra, this.index, timeMs));
    }
  }
}
