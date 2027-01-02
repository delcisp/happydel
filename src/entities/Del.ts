import type Phaser from 'phaser';
import { DEL_SHEET, SEATED_SHEET } from '../config/assets';
import { SCENE_KEYS } from '../config/sceneKeys';
import { IDLE_FRAME_MS } from '../config/walk';
import type { SoundScene } from '../scenes/SoundScene';
import type { Point } from '../systems/collision';
import { NO_FOOTSTEPS, stepFootsteps } from '../systems/footsteps';
import {
  sheetFrame,
  stepWalk,
  type Direction,
  type WalkArea,
  type WalkState,
} from '../systems/walk';
import { Character } from './Character';

const IDLE_FRAMES = 2;

/** Altura da figura, dos pés ao topo do cabelo. */
export const DEL_HEIGHT = 46;

/** Meia largura da figura, da ponta do cabelo ao eixo dos pés. */
export const DEL_HALF_WIDTH = 14;

/** A Del no mundo, sempre desenhada em pixel inteiro. */
export class Del extends Character {
  private walk: WalkState;
  /** Há quanto tempo está sentada; `null` em pé. */
  private seatedMs: number | null = null;
  private footsteps = NO_FOOTSTEPS;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    const walk: WalkState = { x, y, direction: 'down', isWalking: false, walkedPx: 0, idleMs: 0 };
    super(scene, x, y, DEL_SHEET.key, sheetFrame(walk));
    this.walk = walk;
  }

  get direction(): Direction {
    return this.walk.direction;
  }

  get isWalking(): boolean {
    return this.walk.isWalking;
  }

  /** Coloca em outro ponto, sem andar. */
  placeAt({ x, y }: Point): void {
    this.walk = { ...this.walk, x, y };
    this.setPosition(x, y).setDepth(y);
  }

  get isSeated(): boolean {
    return this.seatedMs !== null;
  }

  /** Senta de frente; só `standAt` a levanta. */
  sitAt(point: Point): void {
    this.placeAt(point);
    this.face('down');
    this.seatedMs = 0;
  }

  standAt(point: Point): void {
    this.seatedMs = null;
    this.sprite.setTexture(DEL_SHEET.key);
    this.placeAt(point);
  }

  /** Vira sem sair do lugar. */
  face(direction: Direction): void {
    this.walk = { ...this.walk, direction };
  }

  step(pressed: Direction | null, elapsedMs: number, area: WalkArea): void {
    if (this.seatedMs !== null) {
      this.seatedMs += elapsedMs;
      // A Del é a primeira linha da folha.
      this.sprite.setTexture(SEATED_SHEET.key, Math.floor(this.seatedMs / IDLE_FRAME_MS) % IDLE_FRAMES);
      return;
    }
    this.walk = stepWalk(this.walk, pressed, elapsedMs, area);
    // A fração fica em `walk`; desenhar em pixel inteiro evita tremor em relação à câmera.
    this.setPosition(Math.round(this.walk.x), Math.round(this.walk.y)).setDepth(this.walk.y);
    this.sprite.setFrame(sheetFrame(this.walk));

    const { last } = this.footsteps;
    this.footsteps = stepFootsteps(this.footsteps, this.walk.walkedPx, elapsedMs, Math.random);
    if (this.footsteps.last && this.footsteps.last !== last) {
      this.scene.scene.get<SoundScene>(SCENE_KEYS.sound).playFootstep(this.footsteps.last);
    }
  }
}
