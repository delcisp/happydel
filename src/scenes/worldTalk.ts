import type Phaser from 'phaser';
import { EXTRA_SHEET, NPC_SHEET } from '../config/assets';
import { NPCS } from '../data/npcs';
import type { Del } from '../entities/Del';
import { findHeadRow } from '../entities/Character';
import { Npc } from '../entities/Npc';
import type { Point, Rect } from '../systems/collision';
import { lightAt, type LightMap } from '../systems/light';
import { findPoint, type NamedPoint } from '../systems/mapObjects';
import {
  directionTo,
  isLastPage,
  nearestTalker,
  nextConversation,
  stepGreeting,
  talkAction,
  type Conversation,
  type Greeting,
  type TalkAction,
} from '../systems/talk';
import type { WorldCall } from './worldCall';
import type { WorldMonument } from './worldMonument';
import { DEL_PORTRAIT, type WorldPhoto } from './worldPhoto';
import type { WorldTelescope } from './worldTelescope';
import type { Portrait } from '../ui/dialogueBox';

/** A Del está livre e quem joga pediu a pausa. */
export const PAUSE_EVENT = 'pausa';

/** Os NPCs do Largo e a conversa com eles. A caixa e os balões são desenhados pela UIScene. */
export class WorldTalk {
  readonly npcs: readonly Npc[];
  private readonly friends: readonly Npc[];
  private nearest: Npc | null = null;
  private current: Conversation | null = null;
  private greeting: Greeting = { isNear: false, remainingMs: 0 };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly del: Del,
    points: readonly NamedPoint[],
    private readonly lightMap: LightMap,
    private readonly telescope: WorldTelescope,
    private readonly call: WorldCall,
    private readonly monument: WorldMonument,
    private readonly photo: WorldPhoto,
    /** Ouviu tudo o que o NPC tinha a dizer; sair com Esc não conta. */
    private readonly onHeard: (npcId: string) => void,
  ) {
    this.npcs = NPCS.map((data, row) => {
      const npc = new Npc(scene, findPoint(points, `npc_${data.id}`), data, row);
      return npc;
    });
    this.friends = this.npcs.filter(({ greets }) => greets);

    scene.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      // Sem `repeat`: segurar a tecla que fechou não abre de novo.
      const action =
        event.repeat || event.ctrlKey || event.metaKey || event.altKey ? null : talkAction(event.key);
      // Sem nada aberto para fechar, Esc pausa o jogo.
      if (action === 'close' && !this.conversation && !this.telescope.isBusy && !this.photo.isBusy) {
        scene.events.emit(PAUSE_EVENT);
      } else if (action) {
        this.act(action);
      }
    });
  }

  get conversation(): Conversation | null {
    return this.current ?? this.call.conversation ?? this.monument.conversation ?? this.photo.conversation;
  }

  /** O rosto de quem fala. */
  get portrait(): Portrait | null {
    const portrait = this.call.portrait ?? this.monument.portrait;
    if (portrait) {
      return { ...portrait, headRow: findHeadRow(this.scene, portrait.sheet, portrait.frame) };
    }
    const { speaker } = this.photo;
    if (speaker === 'del') {
      const { sheet, frame } = DEL_PORTRAIT;
      return { sheet, frame, headRow: findHeadRow(this.scene, sheet, frame) };
    }
    const extra = speaker && 'extra' in speaker ? speaker.extra : null;
    if (extra) {
      const frame = extra.frontFrame;
      return { sheet: EXTRA_SHEET, frame, headRow: findHeadRow(this.scene, EXTRA_SHEET, frame) };
    }
    const npc =
      speaker && 'npc' in speaker
        ? speaker.npc
        : this.npcs.find(({ id }) => id === this.current?.id);
    return npc ? { sheet: NPC_SHEET, frame: npc.restFrame, headRow: npc.headRow } : null;
  }

  /** Quem está com o indicador da tecla E. */
  get prompted(): Npc | null {
    return this.conversation || this.photo.isBusy ? null : this.nearest;
  }

  /** Quem está dizendo "Oi!". */
  get greeters(): readonly Npc[] {
    return this.greeting.remainingMs > 0 ? this.friends : [];
  }

  /** Toque ou clique em uma escolha, ou na caixa. */
  choose(index: number): void {
    this.monument.select(index);
    this.act('confirm');
  }

  act(action: TalkAction): void {
    if (
      !this.current &&
      (this.telescope.act(action) ||
        this.call.act(action) ||
        this.monument.act(action) ||
        this.photo.act(action, this.nearest, this.friends))
    ) {
      return;
    }
    const before = this.current;
    this.current = nextConversation(this.current, action, this.nearest);
    if (this.current && !before && this.nearest) {
      this.del.face(directionTo(this.del, this.nearest));
    }
    if (before && !this.current && action !== 'close' && isLastPage(before)) {
      this.onHeard(before.id);
    }
  }

  /** Chamar depois do passo da Del. */
  update(elapsedMs: number, view: Rect): void {
    const feet: Point = this.del;
    this.telescope.update(this.npcs, elapsedMs);
    this.call.update(view);
    this.monument.update();
    this.photo.update(elapsedMs);
    this.nearest = this.telescope.isNear || this.call.isNear || this.monument.isNear || this.photo.prompted
      ? null
      : nearestTalker(
          feet,
          this.del.direction,
          this.npcs.filter(({ greets }) => !greets || !this.photo.isInSquare),
        );
    // Quem acabou de conversar com ela na mesa não diz "Oi!" de novo na praça.
    this.greeting = this.photo.isBusy
      ? { isNear: true, remainingMs: 0 }
      : stepGreeting(this.greeting, feet, this.friends, elapsedMs);
    for (const npc of this.npcs) {
      npc.breathe(this.scene.time.now);
      // Os amigos mudam de lugar na missão da foto.
      npc.setLight(lightAt(this.lightMap, npc.x, npc.y));
    }
  }
}
