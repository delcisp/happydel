import type Phaser from 'phaser';
import { NPC_SHEET, SEATED_SHEET } from '../config/assets';
import { NPC_IDLE_OFFSET_MS } from '../config/talk';
import { IDLE_FRAME_MS } from '../config/walk';
import type { NpcData, Talk } from '../data/npcs';
import { feetBodyAt, type Point, type Rect } from '../systems/collision';
import { Character, FEET_Y, findHeadRow } from './Character';

const IDLE_FRAMES = 2;
/** Quanto a cabeça desce em quem senta, como em assets-src/sprites/sentados/build.py. */
const SEATED_DROP = 5;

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
  private isSeated = false;
  private readonly standingBody: { x: number; y: number; width: number; height: number };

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
    this.standingBody = { ...feetBodyAt(this) };
    this.headRow = findHeadRow(scene, NPC_SHEET, restFrame);
  }

  get headY(): number {
    return this.y - FEET_Y + this.headRow + (this.isSeated ? SEATED_DROP : 0);
  }

  /** O que a Del contorna: a área dos pés, do mesmo tamanho que a dela. É sempre o mesmo objeto. */
  get feetBody(): Rect {
    return this.standingBody;
  }

  /** Coloca em outro ponto, sem andar. */
  placeAt({ x, y }: Point): void {
    this.setPosition(x, y).setDepth(y);
    Object.assign(this.standingBody, feetBodyAt(this));
  }

  /** Senta de frente ou fica em pé, no mesmo ponto. Só os amigos têm desenho sentado. */
  setSeated(isSeated: boolean): void {
    this.isSeated = isSeated;
    this.sprite.setTexture((isSeated ? SEATED_SHEET : NPC_SHEET).key);
  }

  breathe(timeMs: number): void {
    const shifted = timeMs + (this.restFrame / IDLE_FRAMES) * NPC_IDLE_OFFSET_MS;
    // Na folha de quem senta, a Del ocupa a primeira linha.
    const firstFrame = this.isSeated ? this.restFrame + IDLE_FRAMES : this.mapFrame;
    this.sprite.setFrame(firstFrame + (Math.floor(shifted / IDLE_FRAME_MS) % IDLE_FRAMES));
  }
}
