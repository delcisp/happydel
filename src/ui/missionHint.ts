import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { WorldScene } from '../scenes/WorldScene';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { fillPlate } from './shapes';

const TOP = 4;
/** À esquerda do alto-falante de `soundIcon.ts`, que fica na tela enquanto o som está desligado. */
const RIGHT = GAME_WIDTH - 36;
const MAX_WIDTH = 200;
const PADDING_X = 6;
const PADDING_Y = 4;
/** Contado das descendentes; até a linha de base sobra o mesmo que no alto. */
const PADDING_BOTTOM = 2;
/** Losango que marca o texto como objetivo: meia largura de cada linha. */
const MARKER = [0, 1, 2, 1, 0];
const MARKER_WIDTH = 5;
const TEXT_X = PADDING_X + MARKER_WIDTH + 4;
const DONE_TEXT = 'Missão cumprida!';
const DONE_LINE_HEIGHT = 13;
const FADE_MS = 200;

/** Objetivo do momento, no alto da tela, e o aviso de missão cumprida no lugar dele. */
export function createMissionHint(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const plate = scene.add.container(0, TOP).setVisible(false);
  let shown: string | null = null;
  let shownIsDone = false;

  const update = (): void => {
    const { step, completed } = world.missions;
    const isBusy = world.talk.conversation !== null || world.telescope.isBusy || world.dance.isBusy;
    const isDone = completed !== null;
    const text = isBusy ? null : (completed ?? step?.hint ?? null);
    if (text === shown && isDone === shownIsDone) {
      return;
    }
    shown = text;
    shownIsDone = isDone;
    scene.tweens.killTweensOf(plate);
    plate.removeAll(true).setVisible(text !== null);
    if (text !== null) {
      drawPlate(scene, plate, text, isDone);
      plate.setAlpha(0);
      scene.tweens.add({ targets: plate, alpha: 1, duration: FADE_MS });
    }
  };

  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}

function drawPlate(
  scene: Phaser.Scene,
  plate: Phaser.GameObjects.Container,
  text: string,
  isDone: boolean,
): void {
  const textTop = PADDING_Y - PIXEL_TEXT_CAP_TOP;
  const write = (line: string, y: number, color: string): Phaser.GameObjects.BitmapText =>
    addPixelText(scene, TEXT_X, y, line, color).setMaxWidth(MAX_WIDTH - TEXT_X - PADDING_X);
  const lines = isDone
    ? [
        write(DONE_TEXT, textTop, PALETTE.lampLight),
        write(text, textTop + DONE_LINE_HEIGHT, PALETTE.whiteLight),
      ]
    : [write(text, textTop, PALETTE.whiteLight)];

  const width = TEXT_X + Math.max(...lines.map((line) => Math.round(line.width))) + PADDING_X;
  const lastLine = Math.max(...lines.map((line) => line.y + Math.round(line.height)));
  const height = lastLine + PADDING_BOTTOM;

  const shape = scene.add.graphics();
  fillPlate(shape, -1, -1, width + 2, height + 2, isDone ? PALETTE.lampLight : PALETTE.delHair);
  fillPlate(shape, 0, 0, width, height, PALETTE.uiWine);
  shape.fillStyle(hexToNumber(PALETTE.lampLight));
  const markerTop = PADDING_Y + (PIXEL_TEXT_CAP_HEIGHT - MARKER.length) / 2;
  MARKER.forEach((half, row) => {
    shape.fillRect(PADDING_X + 2 - half, markerTop + row, half * 2 + 1, 1);
  });

  plate.add([shape, ...lines]).setX(RIGHT - width);
}
