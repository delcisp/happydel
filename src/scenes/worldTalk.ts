import type Phaser from 'phaser';
import { EXTRA_SHEET, NPC_SHEET } from '../config/assets';
import { NPCS } from '../data/npcs';
import type { Del } from '../entities/Del';
import { findHeadRow } from '../entities/Character';
import { Npc } from '../entities/Npc';
import type { Point } from '../systems/collision';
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
import type { WorldDance } from './worldDance';
import type { WorldTelescope } from './worldTelescope';
import type { Portrait } from '../ui/dialogueBox';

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
    lightMap: LightMap,
    private readonly telescope: WorldTelescope,
    private readonly dance: WorldDance,
    /** Ouviu tudo o que o NPC tinha a dizer; sair com Esc não conta. */
    private readonly onHeard: (npcId: string) => void,
  ) {
    this.npcs = NPCS.map((data, row) => {
      const npc = new Npc(scene, findPoint(points, `npc_${data.id}`), data, row);
      npc.setLight(lightAt(lightMap, npc.x, npc.y));
      return npc;
    });
    this.friends = this.npcs.filter(({ greets }) => greets);

    scene.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      // Sem `repeat`: segurar a tecla que fechou não abre de novo.
      const action =
        event.repeat || event.ctrlKey || event.metaKey || event.altKey ? null : talkAction(event.key);
      if (action) {
        this.act(action);
      }
    });
  }

  get conversation(): Conversation | null {
    return this.current ?? this.dance.conversation;
  }

  /** O rosto de quem fala. */
  get portrait(): Portrait | null {
    const { conversation, dance } = this;
    if (dance.speaker) {
      const frame = dance.speaker.frontFrame;
      return { sheet: EXTRA_SHEET, frame, headRow: findHeadRow(this.scene, EXTRA_SHEET, frame) };
    }
    const npc = this.npcs.find(({ id }) => id === conversation?.id);
    return npc ? { sheet: NPC_SHEET, frame: npc.restFrame, headRow: npc.headRow } : null;
  }

  /** Quem está com o indicador da tecla E. */
  get prompted(): Npc | null {
    return this.conversation ? null : this.nearest;
  }

  /** Quem está dizendo "Oi!". */
  get greeters(): readonly Npc[] {
    return this.greeting.remainingMs > 0 ? this.friends : [];
  }

  act(action: TalkAction): void {
    if (this.telescope.act(action) || this.dance.act(action)) {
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
  update(elapsedMs: number): void {
    const feet: Point = this.del;
    this.telescope.update(this.npcs, elapsedMs);
    this.dance.update(elapsedMs);
    this.nearest = this.telescope.isNear || this.dance.isNear
      ? null
      : nearestTalker(feet, this.del.direction, this.npcs);
    this.greeting = stepGreeting(this.greeting, feet, this.friends, elapsedMs);
    for (const npc of this.npcs) {
      npc.breathe(this.scene.time.now);
    }
  }
}
