import type Phaser from 'phaser';
import { VIOLINIST_SHEET } from '../config/assets';
import { DANCE_FRAME_MS, VIOLIN_FRAMES } from '../config/extras';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { SoundScene } from '../scenes/SoundScene';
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

  /** O arco vira de direção a cada tempo do compasso e para na pausa da música. */
  play(): void {
    const { violinMs } = this.scene.scene.get<SoundScene>(SCENE_KEYS.sound);
    this.sprite.setFrame(Math.floor(violinMs / DANCE_FRAME_MS) % VIOLIN_FRAMES);
  }
}
