import type Phaser from 'phaser';
import { VIOLINIST_SHEET } from '../config/assets';
import { VIOLIN_FRAMES, VIOLIN_FRAME_MS } from '../config/extras';
import { feetBodyAt, type Point, type Rect } from '../systems/collision';
import { Character } from './Character';

/** Toca na rua em frente ao Teatro. Não conversa; o som dele está em `src/data/audio.ts`. */
export class Violinist extends Character {
  constructor(scene: Phaser.Scene, { x, y }: Point) {
    super(scene, Math.round(x), Math.round(y), VIOLINIST_SHEET.key, 0);
  }

  get frameIndex(): number {
    return Number(this.sprite.frame.name);
  }

  /** O que a Del contorna. */
  get feetBody(): Rect {
    return feetBodyAt(this);
  }

  play(timeMs: number): void {
    this.sprite.setFrame(Math.floor(timeMs / VIOLIN_FRAME_MS) % VIOLIN_FRAMES);
  }
}
