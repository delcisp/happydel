import type Phaser from 'phaser';
import { DEL_SHEET } from '../config/assets';
import { FADE_COLOR } from '../config/opening';
import { hexToNumber, PALETTE } from '../config/palette';
import {
  ARRIVAL_BELOW,
  DEVELOP_MS,
  FLASH_MS,
  FRIEND_SPOTS,
  HELPER_DISTANCE,
  PHOTO_OPEN_MS,
  PHOTO_REVEAL_MS,
  PLACE_CHANGE_MS,
  POSE_MS,
  SEAT_ABOVE,
  SPOT_DISTANCE,
  SPOT_SPEED,
  SQUARE_RANGE,
} from '../config/photo';
import { SCENE_KEYS } from '../config/sceneKeys';
import { LINE_GUARD_MS } from '../config/talk';
import { MAX_STEP_MS } from '../config/walk';
import type { MissionEvent } from '../data/missions';
import { DEL_NAME, PHOTO_LINES, PHOTOGRAPHER_NAME } from '../data/photo';
import { DEL_HALF_WIDTH, type Del } from '../entities/Del';
import type { Extra } from '../entities/Extra';
import type { Npc } from '../entities/Npc';
import { stepVista } from '../systems/cameraFrame';
import type { Point } from '../systems/collision';
import { directionTo, distance, type Conversation, type TalkAction } from '../systems/talk';
import type { SoundScene } from './SoundScene';

/** Luz no chão que marca o lugar da Del. */
const SPOT = { width: 30, height: 11, alpha: 0.4, pulse: 0.15, periodMs: 1400 } as const;
const SPOT_DEPTH = 1;

/** Primeiro quadro da folha da Del: de frente, parada. */
const DEL_FRONT_FRAME = 0;

/** Quem diz a fala que está na caixa. */
type Speaker = { readonly npc: Npc } | { readonly extra: Extra } | 'del';

interface Line {
  readonly conversation: Conversation;
  readonly speaker: Speaker;
  /** Depois da fala; com Esc, não acontece. */
  readonly onHeard: () => void;
  readonly isRequired: boolean;
}

/** O que está acontecendo sozinho, com a Del parada. */
type Moment = 'mudando de lugar' | 'posando' | 'revelando';

/**
 * A foto com os amigos: o convite na mesa, o pedido a alguém da praça, a pose e a foto na mão. Em que
 * ponto ela está, quem diz é o passo atual das missões.
 */
export class WorldPhoto {
  private readonly spot: Phaser.GameObjects.Ellipse;
  private line: Line | null = null;
  private lineMs = 0;
  private moment: Moment | null = null;
  private momentMs = 0;
  /** Onde a Del está ao se ajeitar, com fração: a posição dela é arredondada, e em tela rápida o passo se perderia. */
  private settling: Point | null = null;
  private helper: Extra | null = null;
  /** De quem a tecla E é agora. */
  private near: Extra | null = null;
  private opened = false;
  private viewProgress = 0;
  private openMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly del: Del,
    private readonly place: Point,
    private readonly cameraPlace: Point,
    /** Quem está parado perto dali. */
    private readonly helpers: readonly Extra[],
    private readonly step: () => MissionEvent | null,
    private readonly record: (event: MissionEvent) => void,
  ) {
    this.spot = scene.add
      .ellipse(place.x, place.y - 1, SPOT.width, SPOT.height, hexToNumber(PALETTE.lampLight))
      .setDepth(SPOT_DEPTH)
      .setVisible(false);
  }

  /** A Del espera: uma cena curta ou a foto na tela. */
  get isBusy(): boolean {
    return this.moment !== null || this.isViewing;
  }

  /** Do pedido até a foto na mão, com a Del perto do lugar: a câmera fica perto, e a tecla E não é dos amigos. */
  get isInSquare(): boolean {
    const step = this.step();
    return (
      (step === 'pediu a foto' || step === 'tirou a foto' || step === 'viu a foto') &&
      distance(this.del, this.place) <= SQUARE_RANGE
    );
  }

  get isViewing(): boolean {
    return this.opened || this.viewProgress > 0;
  }

  /** 0 é a foto fora da tela e 1, no lugar. */
  get progress(): number {
    return this.viewProgress;
  }

  /** Há quanto tempo a foto está aberta: a imagem aparece aos poucos no papel. */
  get openedMs(): number {
    return this.openMs;
  }

  /** Só fecha com a imagem inteira: um toque a mais não tira a foto da tela antes de ela ser vista. */
  get canClose(): boolean {
    return this.opened && this.openMs >= PHOTO_REVEAL_MS;
  }

  /** Quem tem o indicador da tecla E. */
  get prompted(): Extra | null {
    return this.isBusy || this.line ? null : this.near;
  }

  /** Se a Del está logo acima de quem tem a tecla E, com o rosto onde ela apareceria. */
  get isDelAbove(): boolean {
    const { near, del } = this;
    return near !== null && del.y < near.y && Math.abs(del.x - near.x) < DEL_HALF_WIDTH * 2;
  }

  get conversation(): Conversation | null {
    return this.line?.conversation ?? null;
  }

  get speaker(): Speaker | null {
    return this.line?.speaker ?? null;
  }

  /** Devolve se a ação era para a foto. `npc` é com quem a Del falaria. */
  act(action: TalkAction, npc: Npc | null, friends: readonly Npc[]): boolean {
    if (this.line) {
      this.answer(action);
      return true;
    }
    if (this.isBusy) {
      this.closePhoto(action);
      return true;
    }
    if (action !== 'interact') {
      return false;
    }
    if (this.near) {
      this.talkToHelper(this.near);
      return true;
    }
    if (npc?.greets === true && this.step() === 'aceitou o convite') {
      this.del.face(directionTo(this.del, npc));
      this.say(npc.talk?.name ?? '', PHOTO_LINES.invite, { npc }, () => this.goToSquare(friends));
      return true;
    }
    return false;
  }

  /** Chamar depois do passo da Del. */
  update(elapsedMs: number): void {
    const step = this.step();
    this.lineMs += elapsedMs;
    this.near = this.findNear(step);
    this.viewProgress = stepVista(this.viewProgress, this.opened, elapsedMs, PHOTO_OPEN_MS);
    this.openMs = this.isViewing ? this.openMs + elapsedMs : 0;

    const isWaited = step === 'tirou a foto' && this.moment === null && this.line === null;
    const wave = Math.sin((this.scene.time.now / SPOT.periodMs) * Math.PI * 2);
    this.spot.setVisible(isWaited).setAlpha(SPOT.alpha + SPOT.pulse * wave);
    if (isWaited && distance(this.del, this.place) <= SPOT_DISTANCE) {
      this.start('posando');
    }
    if (this.moment === 'posando') {
      this.pose(elapsedMs);
    } else if (this.moment === 'revelando') {
      this.momentMs += elapsedMs;
      if (this.momentMs >= DEVELOP_MS) {
        this.moment = null;
        this.del.standAt(this.place);
        this.announce();
      }
    }
  }

  private findNear(step: MissionEvent | null): Extra | null {
    const candidates =
      step === 'pediu a foto' ? this.helpers : step === 'viu a foto' && this.helper ? [this.helper] : [];
    return (
      candidates
        .filter((extra) => distance(this.del, extra) <= HELPER_DISTANCE)
        .sort((a, b) => distance(this.del, a) - distance(this.del, b))[0] ?? null
    );
  }

  /** Os amigos e a Del trocam de lugar com a tela escura. */
  private goToSquare(friends: readonly Npc[]): void {
    this.start('mudando de lugar');
    const { main } = this.scene.cameras;
    main
      .fadeOut(PLACE_CHANGE_MS, ...FADE_COLOR)
      .once('camerafadeoutcomplete', () => {
        const { x, y } = this.place;
        friends.forEach((friend, index) => {
          const spot = FRIEND_SPOTS[index];
          if (spot) {
            friend.placeAt({ x: x + spot.x, y: y + spot.y });
            friend.setSeated(spot.isSeated);
          }
        });
        this.del.placeAt({ x, y: y + ARRIVAL_BELOW });
        this.del.face('down');
        this.record('aceitou o convite');
        main.fadeIn(PLACE_CHANGE_MS, ...FADE_COLOR).once('camerafadeincomplete', () => {
          this.moment = null;
        });
      });
  }

  private talkToHelper(extra: Extra): void {
    this.del.face(directionTo(this.del, extra));
    if (this.step() === 'viu a foto') {
      this.opened = true;
      this.openMs = 0;
      return;
    }
    const toDel = directionTo(extra, this.del);
    extra.turnTo(POSE_TOWARDS[toDel]);
    this.say(DEL_NAME, PHOTO_LINES.ask, 'del', () =>
      this.say(PHOTOGRAPHER_NAME, PHOTO_LINES.accept, { extra }, () => {
        this.helper = extra;
        this.partner()?.pause();
        const corner = { x: extra.x, y: this.cameraPlace.y };
        extra.goAlong([corner, this.cameraPlace], () => extra.turnTo('costas'));
        this.record('pediu a foto');
      }),
    );
  }

  /** Ajeita a Del no lugar e a senta no banco. */
  private pose(elapsedMs: number): void {
    if (this.del.isSeated) {
      this.waitForFlash(elapsedMs);
      return;
    }
    const from = this.settling ?? { x: this.del.x, y: this.del.y };
    const left = distance(from, this.place);
    if (left > 0) {
      const share = Math.min(1, (SPOT_SPEED * Math.min(elapsedMs, MAX_STEP_MS)) / 1000 / left);
      // No fim, o ponto exato: a soma das frações poderia parar ao lado.
      this.settling =
        share === 1
          ? this.place
          : {
              x: from.x + (this.place.x - from.x) * share,
              y: from.y + (this.place.y - from.y) * share,
            };
      this.del.placeAt(this.settling);
      return;
    }
    this.del.sitAt({ x: this.place.x, y: this.place.y - SEAT_ABOVE });
  }

  /** Espera quem fotografa chegar e conta até o clarão. */
  private waitForFlash(elapsedMs: number): void {
    if (this.helper?.isOnErrand !== false) {
      return;
    }
    this.momentMs += elapsedMs;
    if (this.momentMs >= POSE_MS) {
      this.scene.scene.get<SoundScene>(SCENE_KEYS.sound).playEffect('postal');
      this.scene.cameras.main.flash(FLASH_MS, 255, 255, 255, true);
      this.start('revelando');
    }
  }

  /** Quem estava em dupla com a pessoa que veio: sem ela, espera parado. */
  private partner(): Extra | undefined {
    const { helper } = this;
    return helper ? this.helpers.find((extra) => extra.isPairedWith(helper)) : undefined;
  }

  private announce(): void {
    const { helper } = this;
    if (helper) {
      const onHeard = (): void => this.record('tirou a foto');
      // Sem saída no meio: a foto já foi tirada.
      this.say(PHOTOGRAPHER_NAME, PHOTO_LINES.ready, { extra: helper }, onHeard, true);
    }
  }

  private closePhoto(action: TalkAction): void {
    if (this.canClose && action !== 'previous' && action !== 'next') {
      this.opened = false;
      this.record('viu a foto');
      const partner = this.partner();
      this.helper?.goBack(() => partner?.turnTo(null));
      this.helper = null;
    }
  }

  private start(moment: Moment): void {
    this.moment = moment;
    this.momentMs = 0;
    this.settling = null;
  }

  private say(
    name: string,
    text: string,
    speaker: Speaker,
    onHeard: () => void,
    isRequired = false,
  ): void {
    const talk = { name, line: text, choices: [] };
    const conversation = { id: 'foto', talk, page: 0, selected: 0 };
    this.line = { conversation, speaker, onHeard, isRequired };
    this.lineMs = 0;
  }

  private answer(action: TalkAction): void {
    const { line } = this;
    // A fala da foto pronta chega sozinha: o aperto que vinha de antes não a passa.
    const isEarly = line?.isRequired === true && this.lineMs < LINE_GUARD_MS;
    if (!line || isEarly || action === 'previous' || action === 'next') {
      return;
    }
    this.line = null;
    if (action !== 'close' || line.isRequired) {
      line.onHeard();
    } else {
      this.near?.turnTo(null);
    }
  }
}

const POSE_TOWARDS = { up: 'costas', down: 'frente', left: 'esquerda', right: 'direita' } as const;

/** Folha e quadro do retrato da Del. */
export const DEL_PORTRAIT = { sheet: DEL_SHEET, frame: DEL_FRONT_FRAME } as const;
