import type Phaser from 'phaser';
import { NPC_SHEET } from '../config/assets';
import { NPC_IDLE_OFFSET_MS } from '../config/talk';
import { IDLE_FRAME_MS } from '../config/walk';
import type { NpcData, Talk } from '../data/npcs';
import { feetBodyAt, type Point, type Rect } from '../systems/collision';
import { Character, FEET_Y } from './Character';

const IDLE_FRAMES = 2;

/** Personagem parado, que respira no lugar. `row` é a linha dele na folha. */
export class Npc extends Character {
  readonly id: string;
  readonly talk: Talk | null;
  readonly greets: boolean;
  /** Quadro em repouso, usado no retrato. */
  readonly restFrame: number;
  /** Primeira linha do quadro com desenho: o alto do cabelo. */
  readonly headRow: number;
  /** Quadro em repouso no mapa. */
  private readonly mapFrame: number;

  constructor(scene: Phaser.Scene, { x, y }: Point, data: NpcData, row: number) {
    const { id, talk, greets, mapRow = row } = data;
    const restFrame = row * IDLE_FRAMES;
    const mapFrame = mapRow * IDLE_FRAMES;
    super(scene, Math.round(x), Math.round(y), NPC_SHEET.key, mapFrame);
    this.mapFrame = mapFrame;
    this.id = id;
    this.talk = talk;
    this.greets = greets;
    this.restFrame = restFrame;
    this.headRow = findHeadRow(scene, restFrame);
  }

  get headY(): number {
    return this.y - FEET_Y + this.headRow;
  }

  /** O que a Del contorna: a área dos pés, do mesmo tamanho que a dela. */
  get feetBody(): Rect {
    return feetBodyAt(this);
  }

  breathe(timeMs: number): void {
    const shifted = timeMs + (this.restFrame / IDLE_FRAMES) * NPC_IDLE_OFFSET_MS;
    this.sprite.setFrame(this.mapFrame + (Math.floor(shifted / IDLE_FRAME_MS) % IDLE_FRAMES));
  }
}

/** Os NPCs têm alturas diferentes; medir no desenho evita repetir a altura de cada um no código. */
function findHeadRow(scene: Phaser.Scene, frame: number): number {
  for (let row = 0; row < FEET_Y; row++) {
    for (let column = 0; column < NPC_SHEET.frameWidth; column++) {
      if ((scene.textures.getPixelAlpha(column, row, NPC_SHEET.key, frame) ?? 0) > 0) {
        return row;
      }
    }
  }
  return 0;
}
