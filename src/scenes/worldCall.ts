import type Phaser from 'phaser';
import { DEL_SHEET, EXTRA_SHEET, type SpriteSheetAsset } from '../config/assets';
import {
  CROWD_DISTANCE,
  GUEST_DISTANCE,
  GUEST_PARTNER_DISTANCE,
  GUESTS,
  SETTLE_DISTANCE,
} from '../config/call';
import { hexToNumber, PALETTE } from '../config/palette';
import { AUDIENCE_NAME, CALL_TALKS, CROWD_TALK, PASSERBY_NAME } from '../data/call';
import type { MissionEvent } from '../data/missions';
import { DEL_NAME } from '../data/photo';
import type { Del } from '../entities/Del';
import type { Extra } from '../entities/Extra';
import type { Point, Rect } from '../systems/collision';
import { isInView } from '../systems/extras';
import { directionTo, distance, type Conversation, type TalkAction } from '../systems/talk';
import { SpokenLines } from './spokenLines';
import type { WorldExtras } from './worldExtras';

/** Luz no chão sob quem a Del pode chamar e no lugar dela no público. */
const SPOT = { width: 34, height: 12, alpha: 0.4, pulse: 0.15, periodMs: 1600 } as const;
const SPOT_DEPTH = 1;

const POSE_TOWARDS = { up: 'costas', down: 'frente', left: 'esquerda', right: 'direita' } as const;

interface Guest {
  readonly extra: Extra;
  readonly path: readonly Point[];
  readonly partner: Extra | undefined;
  readonly spot: Phaser.GameObjects.Ellipse;
  isCalled: boolean;
}

/** A cúpula acendeu: a Del chama quatro pessoas para o show e, com a praça cheia, ouve o público. */
export class WorldCall {
  private readonly lines = new SpokenLines<Extra | 'del'>('chamada');
  private readonly guests: readonly Guest[];
  private readonly crowdSpot: Phaser.GameObjects.Ellipse;
  private near: Guest | null = null;
  private nearCrowd: Extra | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly del: Del,
    private readonly crowd: WorldExtras,
    /** O lugar da Del no meio do público. */
    private readonly place: Point,
    private readonly step: () => MissionEvent | null,
    private readonly record: (event: MissionEvent) => void,
    private readonly onFull: () => void,
  ) {
    this.guests = GUESTS.flatMap(({ from, path }) => {
      const [extra, other] = crowd.nearestTo(from);
      // Os testes abrem mapas sem figurantes; que o Largo tem os quatro, `call.test.ts` confere.
      if (!extra || distance(extra, from) > 0) {
        return [];
      }
      const partner =
        other && distance(other, from) <= GUEST_PARTNER_DISTANCE ? other : undefined;
      return [{ extra, path, partner, spot: this.addSpot(extra), isCalled: false }];
    });
    this.crowdSpot = this.addSpot(place);
  }

  get conversation(): Conversation | null {
    return this.lines.conversation;
  }

  get calledCount(): number {
    return this.guests.filter(({ isCalled }) => isCalled).length;
  }

  private get isFull(): boolean {
    return this.calledCount === this.guests.length;
  }

  get guestCount(): number {
    return this.guests.length;
  }

  /** Quem tem a tecla E. */
  get prompted(): Extra | null {
    return this.conversation ? null : (this.near?.extra ?? this.nearCrowd);
  }

  /** A tecla E é desta missão, e não de um NPC. */
  get isNear(): boolean {
    return this.near !== null || this.nearCrowd !== null;
  }

  get portrait(): { readonly sheet: SpriteSheetAsset; readonly frame: number } | null {
    const { speaker } = this.lines;
    if (!speaker) {
      return null;
    }
    return speaker === 'del'
      ? { sheet: DEL_SHEET, frame: 0 }
      : { sheet: EXTRA_SHEET, frame: speaker.frontFrame };
  }

  /** Devolve se a ação era para esta missão. */
  act(action: TalkAction): boolean {
    if (this.lines.act(action)) {
      // Saiu no meio: a pessoa volta ao que fazia.
      if (!this.conversation) {
        this.nearCrowd?.turnTo(null);
        if (this.near && !this.near.isCalled) {
          this.near.extra.turnTo(null);
        }
      }
      return true;
    }
    if (action !== 'interact') {
      return false;
    }
    if (this.near) {
      this.call(this.near);
      return true;
    }
    if (this.nearCrowd) {
      this.hearCrowd(this.nearCrowd);
      return true;
    }
    return false;
  }

  /** Chamar depois do passo da Del. `view` é o que a câmera mostra. */
  update(view: Rect): void {
    const step = this.step();
    const waiting = step === 'chamou o povo' ? this.guests.filter(({ isCalled }) => !isCalled) : [];
    this.near =
      waiting
        .filter(({ extra }) => distance(this.del, extra) <= GUEST_DISTANCE)
        .sort((a, b) => distance(this.del, a.extra) - distance(this.del, b.extra))[0] ?? null;
    const isCrowdWaiting = step === 'falou com o público';
    this.nearCrowd =
      isCrowdWaiting && distance(this.del, this.place) <= CROWD_DISTANCE
        ? (this.crowd.audienceNear(this.place)[0] ?? null)
        : null;

    const wave = Math.sin((this.scene.time.now / SPOT.periodMs) * Math.PI * 2);
    const alpha = SPOT.alpha + SPOT.pulse * wave;
    for (const guest of this.guests) {
      guest.spot.setVisible(waiting.includes(guest)).setAlpha(alpha);
      this.follow(guest, view);
    }
    this.crowdSpot.setVisible(isCrowdWaiting).setAlpha(alpha);
  }

  /** Quem sai da tela já chegou: a Del anda mais depressa e não pode achar o público vazio. */
  private follow({ extra, path, isCalled }: Guest, view: Rect): void {
    const end = path.at(-1);
    if (!isCalled || !end) {
      return;
    }
    if (extra.isOnErrand) {
      if (!isInView(extra, view) && !isInView(end, view)) {
        extra.finishErrand();
      }
    } else if (!extra.isSettled && distance(this.del, extra) > SETTLE_DISTANCE) {
      extra.settle();
    }
  }

  private call(guest: Guest): void {
    const talk = CALL_TALKS[this.calledCount];
    if (!talk) {
      return;
    }
    const { extra } = guest;
    const sayAs = (line: string, isRequired: boolean, onHeard: () => void): void =>
      this.lines.say({ name: PASSERBY_NAME, line, choices: [] }, extra, isRequired, onHeard);
    this.del.face(directionTo(this.del, extra));
    extra.turnTo(POSE_TOWARDS[directionTo(extra, this.del)]);
    this.lines.say({ name: DEL_NAME, line: talk.invite, choices: [] }, 'del', false, () =>
      sayAs(talk.story, false, () =>
        sayAs(talk.leave, true, () => {
          guest.isCalled = true;
          guest.partner?.turnTo('frente');
          extra.goAlong(guest.path, () => {
            extra.turnTo('costas');
            // Quem chega com a praça já cheia entra na festa.
            if (this.isFull) {
              extra.cheer();
            }
          });
          if (this.isFull) {
            this.record('chamou o povo');
            this.onFull();
          }
        }),
      ),
    );
  }

  private hearCrowd(speaker: Extra): void {
    const [line, ...more] = CROWD_TALK;
    const isOnLeft = speaker.x < this.del.x;
    this.del.face(isOnLeft ? 'left' : 'right');
    speaker.turnTo(isOnLeft ? 'direita' : 'esquerda');
    this.lines.say({ name: AUDIENCE_NAME, line, more, choices: [] }, speaker, false, () =>
      this.record('falou com o público'),
    );
  }

  private addSpot({ x, y }: Point): Phaser.GameObjects.Ellipse {
    return this.scene.add
      .ellipse(x, y - 1, SPOT.width, SPOT.height, hexToNumber(PALETTE.lampLight))
      .setDepth(SPOT_DEPTH)
      .setVisible(false);
  }
}
