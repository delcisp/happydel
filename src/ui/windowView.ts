import type Phaser from 'phaser';
import {
  WINDOW_CAR,
  WINDOW_DEL_SHEET,
  WINDOW_FLOOR_SHEET,
  WINDOW_LAYERS_SHEET,
  WINDOW_PEOPLE_SHEET,
} from '../config/assets';
import { WINDOW_PAN } from '../config/opening';
import view from '../data/windowView.json';
import type { OpeningView } from './openingView';

const SKY_FRAME = 0;
const FAR_FRAME = 1;
/** Primeiro quadro das camadas de `view.layers`. */
const LAYERS_FRAME = 2;

const SHEET_COLUMNS = 8;
const WALK_FRAMES = 6;
const TALK_COLUMN = 6;
/** Pés no quadro do figurante. */
const FEET_X = 16;
const FEET_Y = 36;
/** Metros por segundo e metros por quadro de quem passeia. */
const WALK_SPEED = 0.9;
const WALK_STEP = 0.23;
const TALK_FRAME_MS = 420;

/** Borda de cima do chão, que tem `FLOOR_ROWS` linhas até a porta. */
const FLOOR_TOP = 130;
const FLOOR_ROWS = 76;

const BLINK_EVERY_MS = 2600;
const BLINK_MS = 130;
const BREATH_MS = 900;

/** Algo na tela que desliza com o olhar. */
interface Sliding {
  readonly image: Phaser.GameObjects.Image;
  readonly pan: number;
}

/**
 * O que a Del vê pela janela: o Largo de lado, com o Teatro ao fundo e à direita.
 * Cada coisa desliza conforme a distância real até a rua: o que está perto passa mais depressa.
 */
export class WindowView implements OpeningView {
  readonly container: Phaser.GameObjects.Container;
  private readonly sliding: readonly Sliding[];
  private readonly people: readonly Phaser.GameObjects.Image[];
  private readonly del: Phaser.GameObjects.Image;
  private elapsedMs = 0;

  constructor(scene: Phaser.Scene) {
    const layer = (frame: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, WINDOW_LAYERS_SHEET.key, frame).setOrigin(0);
    const sky = layer(SKY_FRAME);
    const far = { image: layer(FAR_FRAME), pan: view.turnPan };
    const floor = Array.from({ length: FLOOR_ROWS }, (_, row) => ({
      image: scene.add.image(0, FLOOR_TOP + row, WINDOW_FLOOR_SHEET.key, row).setOrigin(0),
      pan: panFor((FLOOR_TOP + row + 0.5 - view.horizon) / view.eyeHeight),
    }));
    const layers = view.layers.map((distance, index) => ({
      distance,
      image: layer(LAYERS_FRAME + index),
      pan: panFor(sizeAt(distance)),
    }));
    this.people = view.people.map(({ distance, facesLeft }) =>
      scene.add
        .image(0, Math.round(groundAt(distance)), WINDOW_PEOPLE_SHEET.key, 0)
        .setDisplayOrigin(FEET_X, FEET_Y)
        .setFlipX(facesLeft),
    );
    const crowd = view.people.map(({ distance }, index) => ({
      distance,
      image: this.people[index],
    }));
    const car = scene.add.image(0, 0, WINDOW_CAR.key).setOrigin(0);
    this.del = scene.add.image(0, 0, WINDOW_DEL_SHEET.key, 0).setOrigin(0);

    this.sliding = [far, ...floor, ...layers, { image: this.del, pan: view.delPan }];
    const byDepth = [...layers, ...crowd]
      .sort((a, b) => b.distance - a.distance)
      .flatMap(({ image }) => image ?? []);
    this.container = scene.add.container(0, 0, [
      sky,
      far.image,
      ...floor.map(({ image }) => image),
      ...byDepth,
      car,
      this.del,
    ]);
    this.step(0);
  }

  step(elapsedMs: number): void {
    this.elapsedMs += elapsedMs;
    const share = panShare(this.elapsedMs);
    for (const { image, pan } of this.sliding) {
      image.setX(-Math.round(pan * share));
    }
    view.people.forEach((person, row) => this.stepPerson(person, row, share));
    this.del
      .setY(Math.floor(this.elapsedMs / BREATH_MS) % 2)
      .setFrame(this.elapsedMs % BLINK_EVERY_MS > BLINK_EVERY_MS - BLINK_MS ? 1 : 0);
  }

  private stepPerson(person: (typeof view.people)[number], row: number, share: number): void {
    const { distance, along, facesLeft, walks } = person;
    const size = sizeAt(distance);
    // Cada um começa em um momento diferente, para não se mexerem juntos.
    const walked = walks ? (WALK_SPEED * this.elapsedMs) / 1000 : 0;
    const column = walks
      ? Math.floor(walked / WALK_STEP + row) % WALK_FRAMES
      : TALK_COLUMN + (Math.floor((this.elapsedMs + row * 190) / TALK_FRAME_MS) % 2);
    const x = view.ahead + (along + (facesLeft ? -walked : walked)) * size - panFor(size) * share;
    this.people[row]?.setX(Math.round(x)).setFrame(row * SHEET_COLUMNS + column);
  }
}

/** Pixels por metro a essa distância da rua. As mesmas contas estão em `praca_vista.py`. */
function sizeAt(distance: number): number {
  return view.focus / (distance + view.eyeBack);
}

function groundAt(distance: number): number {
  return view.horizon + view.eyeHeight * sizeAt(distance);
}

/** Quanto algo desse tamanho desliza no olhar inteiro. */
function panFor(size: number): number {
  return view.turnPan + view.slide * size;
}

/** Onde está o olhar: começa em 1, no Teatro, e termina em 0, no Largo com o monumento. */
function panShare(elapsedMs: number): number {
  const share = Math.min(Math.max((elapsedMs - WINDOW_PAN.startMs) / WINDOW_PAN.durationMs, 0), 1);
  return 1 - share * share * (3 - 2 * share);
}
