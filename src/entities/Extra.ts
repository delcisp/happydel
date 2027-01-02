import type Phaser from 'phaser';
import { EXTRA_SHEET } from '../config/assets';
import { CHEER_HOP_PX } from '../config/call';
import { HELPER_SPEED } from '../config/photo';
import { feetBodyAt, type Point, type Rect } from '../systems/collision';
import {
  photoFrame,
  standingFrame,
  startStroll,
  stepErrand,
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

/** Fora do mapa, onde a Del não chega. */
const NOWHERE: Point = { x: -1000, y: -1000 };
/** De quem está sentado. Quem a barra é o móvel. */
const SEATED_BODY: Rect = { ...NOWHERE, width: 0, height: 0 };

/** Maior distância entre os dois de uma dupla de fotos. */
const PAIR_DISTANCE = 64;

/** Caminho de quem foi chamado. */
interface Errand {
  readonly state: StrollState;
  readonly points: readonly Point[];
  readonly onArrive: () => void;
}

/** Figurante: dança, respira, fica sentado, tira foto ou passeia. Não conversa; na praça, alguém tira a foto da Del. `index` é a ordem dele no mapa. */
export class Extra extends Character {
  private readonly path: StrollPath | null;
  private stroll: StrollState | null;
  private turned: ExtraPose | null = null;
  private errand: Errand | null = null;
  /** Foi chamado e não voltou ao lugar do mapa. */
  private isAway = false;
  private isCheering = false;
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

  /** Muda de lugar e pode sair da luz em que estava. */
  get isMoving(): boolean {
    return this.stroll !== null || this.errand !== null;
  }

  get isSeated(): boolean {
    return this.extra.isSeated;
  }

  /** Foi chamado e ainda está a caminho. */
  get isOnErrand(): boolean {
    return this.errand !== null;
  }

  /** Vai de ponto em ponto, cada trecho em linha reta por um eixo. Até voltar ao lugar, não barra a Del. */
  goAlong(points: readonly Point[], onArrive: () => void): void {
    const { x, y } = this;
    this.isAway = true;
    this.errand = {
      state: { x, y, direction: 'down', walkedPx: 0, pauseMs: 0 },
      points,
      onArrive,
    };
  }

  /** Volta ao lugar do mapa e ao que fazia lá. */
  goBack(onArrive: () => void): void {
    const { x, y } = this.extra;
    this.goAlong([{ x, y: this.y }, { x, y }], () => {
      this.isAway = false;
      this.placeFeet({ x, y });
      this.turnTo(null);
      onArrive();
    });
  }

  /** Chega de uma vez ao fim do caminho. */
  finishErrand(): void {
    const { errand } = this;
    const end = errand?.points.at(-1);
    if (errand && end) {
      this.errand = null;
      this.placeFeet(end);
      errand.onArrive();
    }
  }

  get isSettled(): boolean {
    return !this.isAway;
  }

  /** Fica de vez onde está, e volta a barrar a Del. */
  settle(): void {
    this.isAway = false;
    this.placeFeet(this);
  }

  /** Dança e pula no compasso, mesmo quem só assistia. */
  cheer(): void {
    this.isCheering = true;
    this.turnTo(null);
  }

  /** Se os dois são a mesma dupla de fotos, que fica na mesma linha do mapa. */
  isPairedWith(other: Extra): boolean {
    return (
      other !== this &&
      this.extra.photoTurn !== null &&
      other.extra.photoTurn !== null &&
      this.extra.y === other.extra.y &&
      Math.abs(this.extra.x - other.extra.x) <= PAIR_DISTANCE
    );
  }

  /** Para o que fazia e fica olhando para o mesmo lado, até `turnTo(null)`. */
  pause(): void {
    this.turnTo(this.extra.pose);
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
    if (this.errand) {
      this.stepErrand(this.errand, elapsedMs);
    } else if (this.stroll && this.path) {
      this.stroll = stepStroll(this.stroll, this.path, del, elapsedMs);
      this.placeFeet(this.stroll);
    }
  }

  private stepErrand(errand: Errand, elapsedMs: number): void {
    const points = errand.points.filter(({ x, y }) => x !== errand.state.x || y !== errand.state.y);
    const [next] = points;
    if (!next) {
      this.errand = null;
      errand.onArrive();
      return;
    }
    const state = stepErrand(errand.state, next, HELPER_SPEED, elapsedMs);
    // Um ponto alcançado sai da lista; senão, a volta por ele nunca acabaria.
    const isThere = state.x === next.x && state.y === next.y;
    this.errand = { ...errand, state, points: isThere ? points.slice(1) : points };
    this.placeFeet(state);
  }

  private placeFeet({ x, y }: Point): void {
    this.setPosition(Math.round(x), Math.round(y)).setDepth(this.y);
    const { x: bodyX, y: bodyY } = feetBodyAt({
      x: Math.round(x * BODY_STEPS_PER_PX) / BODY_STEPS_PER_PX,
      y: Math.round(y * BODY_STEPS_PER_PX) / BODY_STEPS_PER_PX,
    });
    this.movingBody.x = this.isAway ? NOWHERE.x : bodyX;
    this.movingBody.y = this.isAway ? NOWHERE.y : bodyY;
  }

  /** Virou para falar com a Del. */
  private get isTurnedAside(): boolean {
    return this.turned !== null && this.turned !== 'costas';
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
    if (this.errand) {
      this.sprite.setFrame(strollFrame(this.errand.state, this.extra.person, this.index, timeMs));
      this.faceSide(this.errand.state.direction === 'left');
    } else if (this.isCheering && !this.isTurnedAside) {
      const dancing = { ...this.extra, pose: 'costas', dances: true } as const;
      const frame = standingFrame(dancing, this.index, danceMs);
      this.sprite.setFrame(frame).setY(frame % 2 === 0 ? -CHEER_HOP_PX : 0);
    } else if (this.turned) {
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
