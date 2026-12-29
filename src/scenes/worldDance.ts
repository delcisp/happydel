import type Phaser from 'phaser';
import { DANCE_DISTANCE, DANCE_CAMERA_MS, LINE_GUARD_MS, STEP_BEATS, STEP_HOP_BEATS } from '../config/dance';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { MAX_STEP_MS } from '../config/walk';
import { AUDIENCE_NAME, DANCE_ROUNDS } from '../data/dance';
import { DEL_HEIGHT, type Del } from '../entities/Del';
import type { Extra } from '../entities/Extra';
import { stepVista } from '../systems/cameraFrame';
import type { Point } from '../systems/collision';
import { isDanceDone, pressDance, startDance, tickDance, type DanceState } from '../systems/dance';
import { distance, type Conversation, type TalkAction } from '../systems/talk';
import type { SoundScene } from './SoundScene';

/** Luz no chão que marca o lugar. */
const SPOT = { width: 34, height: 12, alpha: 0.3, pulse: 0.12, periodMs: 1800 } as const;
/** Acima do fundo e abaixo de todo mundo. */
const SPOT_DEPTH = 1;

/** A dança no show: a Del acompanha as batidas, e o público conta algo a cada sequência. */
export class WorldDance {
  private readonly spot: Phaser.GameObjects.Ellipse;
  private near = false;
  private dance: DanceState | null = null;
  private line: Conversation | null = null;
  private lineMs = 0;
  /** Sequência atual. Quem sai no meio volta para a mesma. */
  private round = 0;
  /** Mostra como se joga, do começo da dança até o primeiro acerto. */
  private isLearning = false;
  /** 0 é a câmera normal e 1, a do show. */
  private viewProgress = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly del: Del,
    private readonly point: Point,
    /** Quem conta cada fala, na ordem das sequências. */
    private readonly speakers: readonly Extra[],
    private readonly onDone: () => void,
  ) {
    this.spot = scene.add
      .ellipse(point.x, point.y - 1, SPOT.width, SPOT.height, hexToNumber(PALETTE.lampLight))
      .setDepth(SPOT_DEPTH);
  }

  /** Dançando ou ouvindo o público: a Del não anda. */
  get isBusy(): boolean {
    return this.dance !== null;
  }

  /** A tecla E é da dança, e não de um NPC. */
  get isNear(): boolean {
    return this.near;
  }

  get isPrompted(): boolean {
    return this.near && !this.isBusy;
  }

  get x(): number {
    return this.del.x;
  }

  get headY(): number {
    return this.del.y - DEL_HEIGHT;
  }

  /** A dança na tela; `null` parada e enquanto alguém fala. */
  get current(): DanceState | null {
    return this.line ? null : this.dance;
  }

  get roundIndex(): number {
    return this.round;
  }

  get needsNote(): boolean {
    return this.isLearning;
  }

  get conversation(): Conversation | null {
    return this.line;
  }

  /** Quem está contando algo. */
  get speaker(): Extra | null {
    return this.line ? (this.speakers[this.round] ?? null) : null;
  }

  get cameraProgress(): number {
    return this.viewProgress;
  }

  /** Devolve se a ação era para a dança. */
  act(action: TalkAction): boolean {
    if (!this.dance) {
      if (action !== 'interact' || !this.near) {
        return false;
      }
      this.isLearning = true;
      this.startRound();
      return true;
    }
    if (this.line) {
      this.answer(action);
    } else if (action === 'previous' || action === 'next') {
      this.dance = pressDance(this.dance, action === 'previous' ? 'left' : 'right');
      this.isLearning &&= this.dance.hits === 0;
    } else if (action !== 'confirm' && !isDanceDone(this.dance)) {
      // Com a sequência completa, a fala já vem: sair agora a perderia.
      this.stop();
    }
    return true;
  }

  /** Chamar depois do passo da Del. */
  update(elapsedMs: number): void {
    this.near = distance(this.del, this.point) <= DANCE_DISTANCE;
    this.viewProgress = stepVista(
      this.viewProgress,
      this.current !== null,
      elapsedMs,
      DANCE_CAMERA_MS,
    );
    const wave = Math.sin((this.scene.time.now / SPOT.periodMs) * Math.PI * 2);
    this.spot.setVisible(!this.isBusy).setAlpha(SPOT.alpha + SPOT.pulse * wave);
    this.lineMs += elapsedMs;

    if (!this.dance || this.line) {
      return;
    }
    this.dance = tickDance(this.dance, this.clockMs, Math.min(elapsedMs, MAX_STEP_MS));
    const { last, beat } = this.dance;
    const sinceStep = last?.isHit === true ? beat - last.beat : Infinity;
    this.del.dance(last && sinceStep < STEP_BEATS ? last.side : 'up', sinceStep < STEP_HOP_BEATS);
    // O público espera o último passo terminar.
    if (isDanceDone(this.dance) && sinceStep >= STEP_BEATS) {
      this.tell();
    }
  }

  private get clockMs(): number {
    return this.scene.scene.get<SoundScene>(SCENE_KEYS.sound).danceMs;
  }

  private startRound(): void {
    const round = DANCE_ROUNDS[this.round];
    if (round) {
      this.dance = startDance(round.sides, this.clockMs);
      this.del.face('up');
    }
  }

  private tell(): void {
    const round = DANCE_ROUNDS[this.round];
    if (!round) {
      return;
    }
    const talk = { name: AUDIENCE_NAME, line: round.line, choices: [] };
    this.line = { id: 'publico', talk, page: 0, selected: 0 };
    this.lineMs = 0;
    const { speaker } = this;
    if (speaker) {
      const isOnLeft = speaker.x < this.del.x;
      speaker.turnTo(isOnLeft ? 'direita' : 'esquerda');
      this.del.dance(isOnLeft ? 'left' : 'right', false);
    }
  }

  /** A sequência já está feita: fechar a fala passa para a seguinte, e com Esc a dança também acaba. */
  private answer(action: TalkAction): void {
    if (action === 'previous' || action === 'next' || this.lineMs < LINE_GUARD_MS) {
      return;
    }
    this.closeLine();
    this.round++;
    if (this.round === DANCE_ROUNDS.length) {
      this.stop();
      this.round = 0;
      this.onDone();
    } else if (action === 'close') {
      this.stop();
    } else {
      this.startRound();
    }
  }

  private closeLine(): void {
    this.speaker?.turnTo(null);
    this.line = null;
  }

  private stop(): void {
    this.closeLine();
    this.dance = null;
    this.del.dance('up', false);
  }
}
