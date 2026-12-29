import type Phaser from 'phaser';
import {
  CABIN_FACE_SHEET,
  CABIN_LAMPS,
  CABIN_LIGHT_SHEET,
  CABIN_OUTSIDE,
  CABIN_SHEET,
} from '../config/assets';
import { GAME_WIDTH } from '../config/display';
import {
  MOUTH_FRAME_MS,
  RIDE_LIGHTS,
  RIDE_SPEED,
  RIDE_STOP_MS,
  SILENCE_BLINK,
  SILENCE_SMILE_MS,
} from '../config/opening';
import { rideDistance, rideSway } from '../systems/carRide';
import type { OpeningView } from './openingView';

/** Cantos do rosto e da luz na imagem, como em `assets-src/sprites/cabine/build.py`. */
const FACE = { x: 275, y: 78 } as const;
const LIGHT = { x: 150, y: 30 } as const;
const LIGHT_FRAMES = 8;
const FACE_COLUMNS = 4;
const SMILE_COLUMN = 3;

const BREATH_MS = 900;
/** Uma piscada a cada `BLINK_EVERY_MS`, com os olhos fechados por `BLINK_MS`. */
const BLINK_EVERY_MS = 2300;
const BLINK_MS = 130;
/** Colunas do rosto enquanto ela fala. */
const TALK_COLUMNS = [2, 1, 2, 0] as const;
/** Trepidação de 1 pixel com o carro andando. */
const BUMP_MS = 210;

const OUTSIDE_TOP = 15;
const OUTSIDE_HEIGHT = 130;
/** As árvores do fundo correm mais devagar que os postes da calçada. */
const OUTSIDE_SHARE = 0.4;
/** Trecho da paisagem com o carro parado: copas e luzes nos vidros, sem poste cortado ao meio. */
const OUTSIDE_STOP_X = 40;
const LAMPS_STOP_X = 260;
/** Largura das bordas fixas, que tapam a fresta quando o carro balança. */
const EDGE = 6;

/** `chegando`: anda, freia e para; `parado`: ela vai responder; `indo`: anda o tempo todo. */
export type CabinRide = 'chegando' | 'parado' | 'indo';

/** Na volta, as luzes dos postes se repetem neste intervalo. */
const HOME_LIGHTS_MS = 3400;

/** A Del no banco de trás, em tela cheia: respira, pisca, sorri e fala, com a rua atrás dos vidros. */
export class Cabin implements OpeningView {
  readonly container: Phaser.GameObjects.Container;
  private readonly outside: Phaser.GameObjects.TileSprite;
  private readonly lamps: Phaser.GameObjects.TileSprite;
  private readonly inside: Phaser.GameObjects.Container;
  private readonly picture: Phaser.GameObjects.Image;
  private readonly face: Phaser.GameObjects.Image;
  private readonly light: Phaser.GameObjects.Image;
  private elapsedMs = 0;
  private hasTalked = false;

  constructor(
    scene: Phaser.Scene,
    private readonly rideKind: CabinRide,
  ) {
    const strip = (key: string): Phaser.GameObjects.TileSprite =>
      scene.add.tileSprite(0, OUTSIDE_TOP, GAME_WIDTH, OUTSIDE_HEIGHT, key).setOrigin(0);
    this.outside = strip(CABIN_OUTSIDE.key);
    this.lamps = strip(CABIN_LAMPS.key);
    const edges = [0, GAME_WIDTH - EDGE].map((x) =>
      scene.add
        .image(0, 0, CABIN_SHEET.key, 0)
        .setOrigin(0)
        .setCrop(x, 0, EDGE, CABIN_SHEET.frameHeight),
    );
    this.picture = scene.add.image(0, 0, CABIN_SHEET.key, 0).setOrigin(0);
    this.face = scene.add.image(FACE.x, FACE.y, CABIN_FACE_SHEET.key, 0).setOrigin(0);
    this.light = scene.add
      .image(LIGHT.x, LIGHT.y, CABIN_LIGHT_SHEET.key, 0)
      .setOrigin(0)
      .setBlendMode('ADD');
    this.inside = scene.add.container(0, 0, [this.picture, this.face, this.light]);
    this.container = scene.add.container(0, 0, [this.outside, this.lamps, ...edges, this.inside]);
    this.step(0, false);
  }

  step(elapsedMs: number, isDelTalking: boolean): void {
    this.elapsedMs += elapsedMs;
    const breath = Math.floor(this.elapsedMs / BREATH_MS) % 2;
    this.picture.setFrame(breath);
    this.face
      .setY(FACE.y + breath)
      .setFrame(this.mouth(isDelTalking) + (this.isBlinking() ? FACE_COLUMNS : 0));
    this.ride();
  }

  private mouth(isDelTalking: boolean): number {
    if (isDelTalking) {
      this.hasTalked = true;
      return TALK_COLUMNS[Math.floor(this.elapsedMs / MOUTH_FRAME_MS) % TALK_COLUMNS.length] ?? 0;
    }
    const isSmiling =
      this.rideKind === 'parado' ? this.elapsedMs > SILENCE_SMILE_MS : this.hasTalked;
    return isSmiling ? SMILE_COLUMN : 0;
  }

  private isBlinking(): boolean {
    if (this.rideKind === 'parado' && this.elapsedMs < SILENCE_BLINK.endMs) {
      return this.elapsedMs >= SILENCE_BLINK.startMs;
    }
    return this.elapsedMs % BLINK_EVERY_MS > BLINK_EVERY_MS - BLINK_MS;
  }

  /** A frente do carro fica à esquerda, então a rua passa para a direita. */
  private ride(): void {
    const { rideKind } = this;
    const elapsedMs = rideKind === 'parado' ? Infinity : this.elapsedMs;
    // Quanto falta para a parada; na volta, quanto já se afastou dela.
    const left = {
      chegando: () => rideDistance(RIDE_STOP_MS) - rideDistance(elapsedMs),
      parado: () => 0,
      indo: () => (-RIDE_SPEED * elapsedMs) / 1000,
    }[rideKind]();
    this.outside.setTilePosition(Math.round(OUTSIDE_STOP_X + left * OUTSIDE_SHARE), 0);
    this.lamps.setTilePosition(Math.round(LAMPS_STOP_X + left), 0);

    const isMoving = Math.abs(left) > RIDE_SPEED / 100;
    const bump = isMoving && Math.floor(elapsedMs / BUMP_MS) % 3 === 0 ? 1 : 0;
    this.inside.setPosition(rideKind === 'chegando' ? Math.round(rideSway(elapsedMs)) : 0, bump);

    const lightsMs = rideKind === 'indo' ? elapsedMs % HOME_LIGHTS_MS : elapsedMs;
    const passing = RIDE_LIGHTS.find(
      ({ startMs, durationMs }) => lightsMs >= startMs && lightsMs < startMs + durationMs,
    );
    this.light.setVisible(passing !== undefined);
    if (passing) {
      const share = (lightsMs - passing.startMs) / passing.durationMs;
      this.light.setFrame(Math.floor(share * LIGHT_FRAMES));
    }
  }
}
