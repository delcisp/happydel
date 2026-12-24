import {
  DANCE_FRAME_MS,
  DANCE_OFFSETS_MS,
  EXTRA_IDLE_OFFSET_MS,
  EXTRA_PAUSE_MS,
  EXTRA_STOP_DISTANCE,
  EXTRA_STOP_MARGIN,
  EXTRA_WALK_PX_PER_FRAME,
  EXTRA_WALK_SPEED,
} from '../config/extras';
import { FEET_BODY_HEIGHT, IDLE_FRAME_MS, MAX_STEP_MS } from '../config/walk';
import type { Point, Rect } from './collision';
import { readProperty, type MapObject } from './mapObjects';

const POSES = ['frente', 'costas', 'esquerda', 'direita'] as const;
export type ExtraPose = (typeof POSES)[number];

/** Figurante como está no mapa. */
export interface ExtraData extends Point {
  /** Linha dele na folha. */
  readonly person: number;
  readonly pose: ExtraPose;
  readonly dances: boolean;
  /** A outra ponta do caminho; `null` em quem fica parado. */
  readonly walkToX: number | null;
}

// Disposição da folha: uma linha por pessoa; a esquerda é a direita espelhada.
const SHEET_ROWS = 14;
const SHEET_COLUMNS = 14;
/** Só as primeiras linhas têm o desenho da caminhada. */
const WALKING_ROWS = 4;
const IDLE_COLUMNS: Readonly<Record<ExtraPose, number>> = {
  frente: 0,
  costas: 2,
  direita: 4,
  esquerda: 4,
};
const DANCE_COLUMNS = { costas: 6, frente: 8 } as const;
const WALK_COLUMN = 10;
/** Quadros do repouso e da dança. */
const LOOP_FRAMES = 2;
const WALK_FRAMES = 4;

/** Metade da largura do quadro, a altura dele e as linhas da sombra abaixo dos pés, com folga. */
const VISIBLE_SIDE = 18;
const VISIBLE_ABOVE = 58;
const VISIBLE_BELOW = 4;

/** Lê a camada de figurantes; um valor inválido para o jogo e diz em qual deles está. */
export function readExtras(objects: readonly MapObject[]): ExtraData[] {
  return objects.map(readExtra);
}

function readExtra(object: MapObject, index: number): ExtraData {
  const { x = 0, y = 0 } = object;
  const fail = (problem: string): never => {
    throw new Error(`Figurante ${index + 1} do mapa, em (${x}, ${y}): ${problem}.`);
  };
  const isRow = (value: unknown): value is number =>
    typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < SHEET_ROWS;

  const person = readProperty(object, 'pessoa');
  if (!isRow(person)) {
    return fail(`"pessoa" deve ser um inteiro de 0 a ${SHEET_ROWS - 1}`);
  }
  const poseValue = readProperty(object, 'pose');
  const pose = POSES.find((candidate) => candidate === poseValue);
  if (!pose) {
    return fail(`"pose" deve ser ${POSES.join(', ')}`);
  }
  const dances = readProperty(object, 'danca');
  if (typeof dances !== 'boolean') {
    return fail('"danca" deve ser verdadeiro ou falso');
  }
  if (dances && !(pose in DANCE_COLUMNS)) {
    return fail('só há dança de frente ou de costas');
  }

  const walkToX = readProperty(object, 'ate_x');
  if (walkToX === undefined) {
    return { x: Math.round(x), y: Math.round(y), person, pose, dances, walkToX: null };
  }
  if (typeof walkToX !== 'number' || !Number.isInteger(walkToX) || walkToX === Math.round(x)) {
    return fail('"ate_x" deve ser um inteiro diferente do x do ponto');
  }
  if (person >= WALKING_ROWS) {
    return fail(`só as pessoas de 0 a ${WALKING_ROWS - 1} andam`);
  }
  if (dances) {
    return fail('quem anda não dança');
  }
  return { x: Math.round(x), y: Math.round(y), person, pose, dances, walkToX };
}

/** Quadro de quem fica no lugar. `index` é a ordem no mapa, que define a defasagem. */
export function standingFrame(
  { person, pose, dances }: Pick<ExtraData, 'person' | 'pose' | 'dances'>,
  index: number,
  timeMs: number,
): number {
  const danceColumn = dances && (pose === 'frente' || pose === 'costas') ? DANCE_COLUMNS[pose] : null;
  const column =
    danceColumn === null
      ? IDLE_COLUMNS[pose] + loopFrame(timeMs + index * EXTRA_IDLE_OFFSET_MS, IDLE_FRAME_MS)
      : danceColumn +
        loopFrame(timeMs + (DANCE_OFFSETS_MS[index % DANCE_OFFSETS_MS.length] ?? 0), DANCE_FRAME_MS);
  return person * SHEET_COLUMNS + column;
}

function loopFrame(timeMs: number, frameMs: number): number {
  return Math.floor(timeMs / frameMs) % LOOP_FRAMES;
}

/** Caminho de ida e volta, na horizontal. */
export interface StrollPath {
  readonly y: number;
  readonly minX: number;
  readonly maxX: number;
}

export interface StrollState {
  /** Posição dos pés, com fração. */
  readonly x: number;
  readonly direction: 'left' | 'right';
  /** Pixels andados desde a última parada; 0 quando está parado. */
  readonly walkedPx: number;
  /** Quanto falta da parada na ponta. */
  readonly pauseMs: number;
}

export function startStroll({ x, walkToX }: { x: number; walkToX: number }): StrollState {
  return { x, direction: walkToX > x ? 'right' : 'left', walkedPx: 0, pauseMs: 0 };
}

export function stepStroll(
  state: StrollState,
  path: StrollPath,
  del: Point,
  elapsedMs: number,
): StrollState {
  const stepMs = Math.min(elapsedMs, MAX_STEP_MS);
  const isRight = state.direction === 'right';
  if (state.pauseMs > 0) {
    const pauseMs = Math.max(state.pauseMs - stepMs, 0);
    // Só vira ao terminar a parada.
    return pauseMs > 0
      ? { ...state, pauseMs }
      : { ...state, pauseMs, direction: isRight ? 'left' : 'right' };
  }
  if (isInTheWay(state, path.y, del)) {
    return { ...state, walkedPx: 0 };
  }
  const distance = (EXTRA_WALK_SPEED * stepMs) / 1000;
  const x = isRight
    ? Math.min(state.x + distance, path.maxX)
    : Math.max(state.x - distance, path.minX);
  return x === (isRight ? path.maxX : path.minX)
    ? { ...state, x, walkedPx: 0, pauseMs: EXTRA_PAUSE_MS }
    : { ...state, x, walkedPx: state.walkedPx + distance };
}

/** Se a Del está logo adiante, na altura em que ele passa. */
function isInTheWay({ x, direction }: StrollState, y: number, del: Point): boolean {
  const ahead = direction === 'right' ? del.x - x : x - del.x;
  return (
    ahead > 0 &&
    ahead <= EXTRA_STOP_DISTANCE &&
    Math.abs(del.y - y) < FEET_BODY_HEIGHT + EXTRA_STOP_MARGIN
  );
}

/** Quadro de quem anda: caminhada pela distância ou repouso de lado, voltado para a direita. */
export function strollFrame(
  { walkedPx }: StrollState,
  person: number,
  index: number,
  timeMs: number,
): number {
  return walkedPx > 0
    ? person * SHEET_COLUMNS +
        WALK_COLUMN +
        (Math.floor(walkedPx / EXTRA_WALK_PX_PER_FRAME) % WALK_FRAMES)
    : standingFrame({ person, pose: 'direita', dances: false }, index, timeMs);
}

/** Se a figura com os pés em `feet` aparece no trecho do mapa mostrado pela câmera. */
export function isInView({ x, y }: Point, view: Rect): boolean {
  return (
    x + VISIBLE_SIDE > view.x &&
    x - VISIBLE_SIDE < view.x + view.width &&
    y + VISIBLE_BELOW > view.y &&
    y - VISIBLE_ABOVE < view.y + view.height
  );
}
