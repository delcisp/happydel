import Phaser from 'phaser';
import { BOAT_SHEET, DEL_SHEET, type SpriteSheetAsset } from '../config/assets';
import { BOAT_DISTANCE, BOAT_OFFSETS, HIDDEN_SPOT, SPOT_WIDTH } from '../config/monument';
import { hexToNumber, PALETTE } from '../config/palette';
import {
  BOAT_POINTS,
  BOAT_TALKS,
  BOATS,
  MONUMENT_LINES,
  MONUMENT_NAME,
  type Boat,
} from '../data/monument';
import { DEL_NAME } from '../data/photo';
import { DEL_HEIGHT, type Del } from '../entities/Del';
import type { Point } from '../systems/collision';
import { findPoint, type NamedPoint } from '../systems/mapObjects';
import { directionTo, distance, type Conversation, type TalkAction } from '../systems/talk';
import { SpokenLines } from './spokenLines';

/** Luz no chão que chama para cada barco. */
const SPOT = { height: 12, alpha: 0.4, pulse: 0.15, periodMs: 1600 } as const;
const SPOT_DEPTH = 1;
/** Luz de um barco aceso, de fora para dentro. */
const GLOW = [
  { width: 46, height: 36 },
  { width: 32, height: 24 },
  { width: 18, height: 14 },
] as const;
const GLOW_ALPHA = 0.24;
/** Até o monumento inteiro ficar atrás da luz. */
const GLOW_DEPTH_BELOW = 100;
const GLOW_MS = 700;

interface BoatPlace extends Point {
  readonly boat: Boat;
  readonly spot: Phaser.GameObjects.Ellipse;
  readonly glow: Phaser.GameObjects.Container;
}

type Speaker = Boat | 'monumento' | 'del';

/** Retrato na folha dos barcos, depois dos quatro. */
const MONUMENT_FRAME = BOATS.length;

/** Os quatro barcos do monumento: uma pista em cada lado, e cada acerto acende o barco. */
export class WorldMonument {
  private readonly places: readonly BoatPlace[];
  private readonly litBoats = new Set<Boat>();
  private near: BoatPlace | null = null;
  private readonly lines = new SpokenLines<Speaker>('monumento');
  private isIntroduced = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly del: Del,
    points: readonly NamedPoint[],
    /** Se a missão é esta. */
    private readonly isCurrent: () => boolean,
    private readonly onDone: () => void,
  ) {
    const color = hexToNumber(PALETTE.lampLight);
    this.places = BOATS.map((boat) => {
      const name = BOAT_POINTS[boat];
      const { x, y } = findPoint(points, name);
      const width = name === HIDDEN_SPOT.point ? HIDDEN_SPOT.width : SPOT_WIDTH;
      const spot = scene.add
        .ellipse(x, y - 1, width, SPOT.height, color)
        .setDepth(SPOT_DEPTH)
        .setVisible(false);
      const offset = BOAT_OFFSETS[name] ?? { x: 0, y: 0 };
      const rings = GLOW.map(({ width, height }) =>
        scene.add
          .ellipse(0, 0, width, height, color, GLOW_ALPHA)
          .setBlendMode(Phaser.BlendModes.ADD),
      );
      const at = { x: x + offset.x, y: y + offset.y };
      const glow = scene.add
        .container(at.x, at.y, rings)
        .setDepth(at.y + GLOW_DEPTH_BELOW)
        .setAlpha(0);
      return { boat, x, y, spot, glow };
    });
  }

  /** A tecla E é de um barco, e não de um NPC. */
  get isNear(): boolean {
    return this.near !== null;
  }

  get isPrompted(): boolean {
    return this.isNear && this.conversation === null;
  }

  get x(): number {
    return this.del.x;
  }

  get headY(): number {
    return this.del.y - DEL_HEIGHT;
  }

  get lit(): readonly Boat[] {
    return [...this.litBoats];
  }

  get conversation(): Conversation | null {
    return this.lines.conversation;
  }

  /** O barco de que o monumento está falando. */
  get boat(): Boat | null {
    const { speaker } = this.lines;
    return speaker === 'monumento' || speaker === 'del' ? null : speaker;
  }

  /** Quadro do retrato de quem fala. */
  get portrait(): { readonly sheet: SpriteSheetAsset; readonly frame: number } | null {
    const { speaker } = this.lines;
    if (!speaker) {
      return null;
    }
    if (speaker === 'del') {
      return { sheet: DEL_SHEET, frame: 0 };
    }
    return {
      sheet: BOAT_SHEET,
      frame: speaker === 'monumento' ? MONUMENT_FRAME : BOATS.indexOf(speaker),
    };
  }

  /** Marca a resposta que foi tocada. */
  select(selected: number): void {
    this.lines.select(selected);
  }

  /** Devolve se a ação era para o monumento. */
  act(action: TalkAction): boolean {
    if (this.lines.act(action)) {
      return true;
    }
    if (action !== 'interact' || !this.near) {
      return false;
    }
    const { boat, glow } = this.near;
    this.del.face(directionTo(this.del, glow));
    if (this.isIntroduced) {
      this.ask(boat);
    } else {
      const [line, ...more] = MONUMENT_LINES.intro;
      this.lines.say({ name: MONUMENT_NAME, line, more, choices: [] }, 'monumento', false, () => {
        this.isIntroduced = true;
        this.ask(boat);
      });
    }
    return true;
  }

  /** Chamar depois do passo da Del. */
  update(): void {
    const waiting = this.isCurrent()
      ? this.places.filter(({ boat }) => !this.litBoats.has(boat))
      : [];
    this.near =
      waiting
        .filter((place) => distance(this.del, place) <= BOAT_DISTANCE)
        .sort((a, b) => distance(this.del, a) - distance(this.del, b))[0] ?? null;
    const wave = Math.sin((this.scene.time.now / SPOT.periodMs) * Math.PI * 2);
    for (const place of this.places) {
      place.spot.setVisible(waiting.includes(place)).setAlpha(SPOT.alpha + SPOT.pulse * wave);
    }
  }

  private ask(boat: Boat): void {
    const { clue, choices, answer } = BOAT_TALKS[boat];
    this.lines.say({ name: MONUMENT_NAME, line: clue, choices }, boat, false, (selected) => {
      if (choices[selected] === answer) {
        this.light(boat);
      } else {
        this.lines.say({ name: MONUMENT_NAME, line: MONUMENT_LINES.wrong, choices: [] }, boat, false, () =>
          this.ask(boat),
        );
      }
    });
  }

  private light(boat: Boat): void {
    const { right, memory } = BOAT_TALKS[boat];
    this.litBoats.add(boat);
    this.scene.tweens.add({
      targets: this.places.find((place) => place.boat === boat)?.glow,
      alpha: 1,
      duration: GLOW_MS,
    });
    this.lines.say({ name: MONUMENT_NAME, line: right, choices: [] }, boat, true, () =>
      this.lines.say({ name: DEL_NAME, line: memory, choices: [] }, 'del', true, () => this.finish()),
    );
  }

  private finish(): void {
    if (this.litBoats.size === BOATS.length) {
      const [line, ...more] = MONUMENT_LINES.done;
      const talk = { name: MONUMENT_NAME, line, more, choices: [] };
      this.lines.say(talk, 'monumento', true, this.onDone);
    }
  }
}
