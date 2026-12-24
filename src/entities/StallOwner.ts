import type Phaser from 'phaser';
import { STALL_OWNER_SHEET } from '../config/assets';
import { NPC_IDLE_OFFSET_MS } from '../config/talk';
import { IDLE_FRAME_MS } from '../config/walk';
import type { Point } from '../systems/collision';
import { Character } from './Character';

const IDLE_FRAMES = 2;

/** Dono de barraca, atrás do balcão: respira e chama quem passa. A barraca já barra a Del. */
export class StallOwner extends Character {
  /** `row` é a linha dele na folha. */
  constructor(
    scene: Phaser.Scene,
    { x, y }: Point,
    private readonly row: number,
  ) {
    super(scene, Math.round(x), Math.round(y), STALL_OWNER_SHEET.key, row * IDLE_FRAMES);
  }

  breathe(timeMs: number): void {
    const step = Math.floor((timeMs + this.row * NPC_IDLE_OFFSET_MS) / IDLE_FRAME_MS);
    this.sprite.setFrame(this.row * IDLE_FRAMES + (step % IDLE_FRAMES));
  }
}
