import type Phaser from 'phaser';
import {
  WINDOW_CAR,
  WINDOW_FAR,
  WINDOW_NEAR,
  WINDOW_PEOPLE_SHEET,
} from '../config/assets';
import type { OpeningView } from './openingView';

/** Quanto a vista desliza, como o olhar dela percorrendo a praça. */
const PAN_MS = 6000;
const FAR_PAN = 26;
const NEAR_START = 24;
const NEAR_PAN = 48;

const SHEET_COLUMNS = 6;
const WALK_FRAMES = 4;
const TALK_COLUMN = 4;
/** Linhas da folha: dez figurantes de perto e, depois, os mesmos menores. */
const SMALL_ROW = 10;
const FEET_X = 14;
const FEET_Y = 43;
const WALK_FRAME_MS = 150;
const TALK_FRAME_MS = 420;

interface Extra {
  readonly look: number;
  readonly x: number;
  readonly y: number;
  /** Pixels por segundo; negativo vai para a esquerda e 0 fica conversando. */
  readonly speed: number;
  readonly isSmall?: boolean;
}

/** De trás para a frente. Posições na imagem do fundo. */
const EXTRAS: readonly Extra[] = [
  { look: 3, x: 262, y: 147, speed: -7, isSmall: true },
  { look: 8, x: 318, y: 149, speed: 6, isSmall: true },
  { look: 6, x: 205, y: 151, speed: 8, isSmall: true },
  { look: 7, x: 330, y: 154, speed: 0, isSmall: true },
  { look: 1, x: 345, y: 155, speed: 0, isSmall: true },
  { look: 0, x: 148, y: 157, speed: 0, isSmall: true },
  { look: 3, x: 162, y: 158, speed: 0, isSmall: true },
  { look: 9, x: 250, y: 160, speed: -9, isSmall: true },
  { look: 5, x: 226, y: 163, speed: 9, isSmall: true },
  { look: 4, x: 382, y: 163, speed: -8, isSmall: true },
  { look: 1, x: 198, y: 186, speed: 0 },
  { look: 2, x: 221, y: 187, speed: 0 },
  { look: 8, x: 318, y: 189, speed: 0 },
  { look: 4, x: 342, y: 190, speed: 0 },
  { look: 6, x: 366, y: 189, speed: 0 },
  { look: 0, x: 60, y: 194, speed: 17 },
  { look: 9, x: 78, y: 195, speed: 17 },
  { look: 3, x: 300, y: 197, speed: -19 },
];

/** O que a Del vê pela janela: o Teatro e o Largo aceso, com gente andando e conversando. */
export class WindowView implements OpeningView {
  private readonly container: Phaser.GameObjects.Container;
  private readonly far: Phaser.GameObjects.Image;
  private readonly near: Phaser.GameObjects.Image;
  private readonly people: readonly Phaser.GameObjects.Image[];
  private elapsedMs = 0;

  constructor(scene: Phaser.Scene) {
    this.far = scene.add.image(0, 0, WINDOW_FAR.key).setOrigin(0);
    this.near = scene.add.image(0, 0, WINDOW_NEAR.key).setOrigin(0);
    this.people = EXTRAS.map(({ speed }) =>
      scene.add
        .image(0, 0, WINDOW_PEOPLE_SHEET.key, 0)
        .setDisplayOrigin(FEET_X, FEET_Y)
        .setFlipX(speed < 0),
    );
    const car = scene.add.image(0, 0, WINDOW_CAR.key).setOrigin(0);
    this.container = scene.add.container(0, 0, [this.far, ...this.people, this.near, car]);
    this.step(0);
  }

  step(elapsedMs: number): void {
    this.elapsedMs += elapsedMs;
    const share = Math.min(this.elapsedMs / PAN_MS, 1);
    const pan = share * share * (3 - 2 * share);
    const farX = -Math.round(pan * FAR_PAN);
    this.far.setX(farX);
    this.near.setX(-Math.round(NEAR_START + pan * NEAR_PAN));
    EXTRAS.forEach(({ look, x, y, speed, isSmall }, index) => {
      // Cada um começa em um momento diferente, para não se mexerem juntos.
      const time = this.elapsedMs + index * 190;
      const column =
        speed === 0
          ? TALK_COLUMN + (Math.floor(time / TALK_FRAME_MS) % 2)
          : Math.floor(time / WALK_FRAME_MS) % WALK_FRAMES;
      this.people[index]
        ?.setPosition(farX + Math.round(x + (speed * this.elapsedMs) / 1000), y)
        .setFrame((look + (isSmall ? SMALL_ROW : 0)) * SHEET_COLUMNS + column);
    });
  }

  destroy(): void {
    this.container.destroy();
  }
}
