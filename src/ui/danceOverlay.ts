import type Phaser from 'phaser';
import { STEP_HOP_BEATS } from '../config/dance';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { DANCE_ROUNDS } from '../data/dance';
import type { WorldScene } from '../scenes/WorldScene';
import { visibleLights, type DanceSide, type DanceState } from '../systems/dance';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { createKeyCap, fillPlate, KEY_CAP_HEIGHT, type KeyCap } from './shapes';
import { isUsingTouch } from './touchControls';

const MARGIN = 6;
const HEIGHT = 34;
const TOP = GAME_HEIGHT - MARGIN - HEIGHT;
const MIDDLE_X = GAME_WIDTH / 2;
const MIDDLE_Y = TOP + HEIGHT / 2;
/** Do meio da tela ao meio de cada tecla, e à ponta da faixa de onde a luz vem. */
const KEY_DISTANCE = 44;
const LIGHT_START = 220;
const SIDE_SIGN: Readonly<Record<DanceSide, number>> = { left: -1, right: 1 };

/** Meia largura de cada linha da luz e dos losangos que contam os acertos. */
const LIGHT_ROWS = [1, 3, 4, 4, 4, 3, 1];
const PIP_ROWS = [0, 1, 2, 3, 2, 1, 0];
const PIP_GAP = 13;

const NOTE_TOP = 4;
const NOTE_PADDING_X = 6;
const NOTE_PADDING_Y = 3;
/** À esquerda do alto-falante de `soundIcon.ts`. */
const EXIT_RIGHT = GAME_WIDTH - 36;
const KEYS_NOTE = 'Aperte ← ou → quando a luz chegar na tecla';
const TOUCH_NOTE = 'Toque no lado da luz quando ela chegar na tecla';

/** Faixa da dança: as luzes vêm das pontas e chegam às teclas na batida. */
export function createDanceOverlay(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  let panel: Panel | null = null;

  const update = (): void => {
    const dance = world.dance.current;
    if (!dance) {
      panel?.destroy();
      panel = null;
      return;
    }
    panel ??= createPanel(scene, world.dance.roundIndex, (side) =>
      world.talk.act(side === 'left' ? 'previous' : 'next'),
    );
    panel.draw(dance);
  };
  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}

interface Panel {
  draw(dance: DanceState): void;
  destroy(): void;
}

function createPanel(
  scene: Phaser.Scene,
  round: number,
  onPress: (side: DanceSide) => void,
): Panel {
  const zones = (['left', 'right'] as const).map((side) =>
    scene.add
      .zone(side === 'left' ? 0 : MIDDLE_X, 0, MIDDLE_X, GAME_HEIGHT)
      .setOrigin(0)
      .setInteractive()
      // No ritmo vale a hora em que o dedo encosta, e não a em que solta.
      .on('pointerdown', () => onPress(side)),
  );

  const plate = scene.add.graphics();
  fillPlate(plate, MARGIN - 1, TOP - 1, GAME_WIDTH - MARGIN * 2 + 2, HEIGHT + 2, PALETTE.delHair);
  fillPlate(plate, MARGIN, TOP, GAME_WIDTH - MARGIN * 2, HEIGHT, PALETTE.theatrePink);
  fillPlate(plate, MARGIN + 1, TOP + 1, GAME_WIDTH - MARGIN * 2 - 2, HEIGHT - 2, PALETTE.uiWine);
  plate.fillStyle(hexToNumber(PALETTE.delHair));
  const trackLength = LIGHT_START - KEY_DISTANCE;
  plate.fillRect(MIDDLE_X - LIGHT_START, MIDDLE_Y - 1, trackLength, 2);
  plate.fillRect(MIDDLE_X + KEY_DISTANCE, MIDDLE_Y - 1, trackLength, 2);

  const marks = scene.add.graphics();
  const keys: Readonly<Record<DanceSide, KeyCap>> = {
    left: createKeyCap(scene, 0, 0, '←'),
    right: createKeyCap(scene, 0, 0, '→'),
  };
  for (const side of ['left', 'right'] as const) {
    const { container, width } = keys[side];
    const x = MIDDLE_X + SIDE_SIGN[side] * KEY_DISTANCE - Math.round(width / 2);
    container.setPosition(x, MIDDLE_Y - Math.round(KEY_CAP_HEIGHT / 2));
  }
  // As luzes passam por cima das teclas.
  const lights = scene.add.graphics();

  const note = createNote(scene, isUsingTouch() ? TOUCH_NOTE : KEYS_NOTE);
  const exit = createExit(scene, `${round + 1}/${DANCE_ROUNDS.length}`);

  return {
    draw: (dance) => {
      const { last, beat, hits, sides } = dance;
      const isFresh = last !== null && beat - last.beat < STEP_HOP_BEATS;
      marks.clear();
      sides.forEach((_, index) => {
        const x = MIDDLE_X + Math.round((index - (sides.length - 1) / 2) * PIP_GAP);
        fillRows(marks, x, MIDDLE_Y, PIP_ROWS, index < hits ? PALETTE.lampLight : PALETTE.delHair);
      });
      for (const side of ['left', 'right'] as const) {
        const isHit = isFresh && last.isHit && last.side === side;
        keys[side].setPressed(isHit);
        if (isHit) {
          const { x, y } = keys[side].container;
          const { width } = keys[side];
          fillPlate(marks, x - 3, y - 3, width + 6, KEY_CAP_HEIGHT + 6, PALETTE.lampLight);
        }
      }
      lights.clear();
      for (const { side, progress } of visibleLights(dance)) {
        const away = KEY_DISTANCE + (LIGHT_START - KEY_DISTANCE) * (1 - progress);
        drawLight(lights, side, away, PALETTE.lampLight);
      }
      if (isFresh && !last.isHit) {
        drawLight(lights, last.side, KEY_DISTANCE, PALETTE.stoneLight);
      }
      note.setVisible(round === 0 && hits === 0);
    },
    destroy: () => {
      const parts = [...zones, plate, marks, lights, note, exit];
      [...parts, keys.left.container, keys.right.container].forEach((part) => part.destroy());
    },
  };
}

function drawLight(
  graphics: Phaser.GameObjects.Graphics,
  side: DanceSide,
  away: number,
  color: string,
): void {
  const x = Math.round(MIDDLE_X + SIDE_SIGN[side] * away);
  const outline = LIGHT_ROWS.map((half) => half + 1);
  fillRows(graphics, x, MIDDLE_Y, [LIGHT_ROWS[0] ?? 0, ...outline, LIGHT_ROWS[0] ?? 0], PALETTE.delHair);
  fillRows(graphics, x, MIDDLE_Y, LIGHT_ROWS, color);
}

/** Uma forma simétrica, dada pela meia largura de cada linha, com o meio em (x, y). */
function fillRows(
  graphics: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  rows: readonly number[],
  color: string,
): void {
  graphics.fillStyle(hexToNumber(color));
  const top = y - Math.floor(rows.length / 2);
  rows.forEach((half, row) => graphics.fillRect(x - half, top + row, half * 2 + 1, 1));
}

function createNote(scene: Phaser.Scene, line: string): Phaser.GameObjects.Container {
  const text = addPixelText(
    scene,
    NOTE_PADDING_X,
    NOTE_PADDING_Y + 2 - PIXEL_TEXT_CAP_TOP,
    line,
    PALETTE.whiteLight,
  );
  const frame = scene.add.graphics();
  const width = Math.round(text.width) + NOTE_PADDING_X * 2;
  fillPlate(frame, 0, 0, width, KEY_CAP_HEIGHT + NOTE_PADDING_Y * 2, PALETTE.uiWine);
  return scene.add.container(NOTE_TOP, NOTE_TOP, [frame, text]);
}

/** Como sair, e em que sequência ela está. */
function createExit(scene: Phaser.Scene, count: string): Phaser.GameObjects.Container {
  const key = createKeyCap(scene, NOTE_PADDING_X, NOTE_PADDING_Y, 'E');
  const textY = NOTE_PADDING_Y + 2 - PIXEL_TEXT_CAP_TOP;
  const label = addPixelText(scene, NOTE_PADDING_X + key.width + 4, textY, 'Sair', PALETTE.whiteLight);
  const countX = label.x + Math.round(label.width) + 10;
  const rounds = addPixelText(scene, countX, textY, count, PALETTE.lampLight);
  const width = countX + Math.round(rounds.width) + NOTE_PADDING_X;
  const frame = scene.add.graphics();
  fillPlate(frame, 0, 0, width, KEY_CAP_HEIGHT + NOTE_PADDING_Y * 2, PALETTE.uiWine);
  return scene.add.container(EXIT_RIGHT - width, NOTE_TOP, [frame, key.container, label, rounds]);
}
