import type Phaser from 'phaser';
import { DEL_SHEET } from '../config/assets';
import { STEP_HOP_PX } from '../config/dance';
import { SCENE_KEYS } from '../config/sceneKeys';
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

/** Altura da figura, dos pés ao topo do cabelo. */
export const DEL_HEIGHT = 46;

/** Meia largura da figura, da ponta do cabelo ao eixo dos pés. */
export const DEL_HALF_WIDTH = 14;

/** A Del no mundo, sempre desenhada em pixel inteiro. */
export class Del extends Character {
  private walk: WalkState;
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

  /** Vira sem sair do lugar. */
  face(direction: Direction): void {
    this.walk = { ...this.walk, direction };
  }

  /** Passo de dança no lugar: vira e, no começo dele, dá um pulinho. */
  dance(direction: Direction, isHopping: boolean): void {
    this.face(direction);
    this.sprite.setY(isHopping ? -STEP_HOP_PX : 0);
  }

  step(pressed: Direction | null, elapsedMs: number, area: WalkArea): void {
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
