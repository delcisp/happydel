import type Phaser from 'phaser';
import { EXTRA_SHEET } from '../config/assets';
import { feetBodyAt, type Point, type Rect } from '../systems/collision';
import {
  photoFrame,
  standingFrame,
  startStroll,
  stepStroll,
  strollFrame,
  strollPath,
  type ExtraData,
  type ExtraPose,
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

/** De quem está sentado: fora do mapa, onde a Del não chega. Quem a barra é o móvel. */
const SEATED_BODY: Rect = { x: -1000, y: -1000, width: 0, height: 0 };

/** Figurante: dança, respira, fica sentado, tira foto ou passeia. Não conversa; no show, conta algo à Del. `index` é a ordem dele no mapa. */
export class Extra extends Character {
  private readonly path: StrollPath | null;
  private stroll: StrollState | null;
  private turned: ExtraPose | null = null;
  private readonly movingBody: { x: number; y: number; width: number; height: number };

  constructor(
    scene: Phaser.Scene,
    private readonly extra: ExtraData,
    private readonly index: number,
  ) {
    const { x, y, pose, walkTo } = extra;
    super(scene, x, y, EXTRA_SHEET.key, standingFrame(extra, index, 0));
    this.movingBody = { ...feetBodyAt(extra) };
    this.path = walkTo && strollPath(extra, walkTo);
    this.stroll = walkTo && startStroll(extra, walkTo);
    this.setDepth(extra.depth);
    this.animate(0, 0);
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
    return this.extra.isSeated ? SEATED_BODY : this.movingBody;
  }

  /** Anda, se for de andar. Vale também fora da tela. */
  step(del: Point, elapsedMs: number): void {
    if (!this.stroll || !this.path) {
      return;
    }
    this.stroll = stepStroll(this.stroll, this.path, del, elapsedMs);
    const { x, y } = this.stroll;
    this.setPosition(Math.round(x), Math.round(y)).setDepth(this.y);
    const { x: bodyX, y: bodyY } = feetBodyAt({
      x: Math.round(x * BODY_STEPS_PER_PX) / BODY_STEPS_PER_PX,
      y: Math.round(y * BODY_STEPS_PER_PX) / BODY_STEPS_PER_PX,
    });
    this.movingBody.x = bodyX;
    this.movingBody.y = bodyY;
  }

  get dances(): boolean {
    return this.extra.dances;
  }

  /** Quadro de frente, usado no retrato. */
  get frontFrame(): number {
    return standingFrame({ ...this.extra, pose: 'frente', dances: false }, 0, 0);
  }

  /** Para de dançar e olha para um lado; `null` volta ao que estava fazendo. */
  turnTo(pose: ExtraPose | null): void {
    this.turned = pose;
    this.faceSide((pose ?? this.extra.pose) === 'esquerda');
  }

  /** `danceMs` é o relógio de quem dança. */
  animate(timeMs: number, danceMs: number): void {
    if (this.turned) {
      const standing = { ...this.extra, pose: this.turned, dances: false };
      this.sprite.setFrame(standingFrame(standing, this.index, timeMs));
    } else if (this.stroll) {
      this.sprite.setFrame(strollFrame(this.stroll, this.extra.person, this.index, timeMs));
      this.faceSide(this.stroll.direction === 'left');
    } else if (this.extra.photoTurn) {
      this.sprite.setFrame(photoFrame(this.extra, this.extra.photoTurn, this.index, timeMs));
    } else {
      this.sprite.setFrame(standingFrame(this.extra, this.index, this.extra.dances ? danceMs : timeMs));
    }
  }
}
