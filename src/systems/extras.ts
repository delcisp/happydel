import {
  DANCE_FRAME_MS,
  DANCE_OFFSETS_MS,
  EXTRA_IDLE_OFFSET_MS,
  EXTRA_PAUSE_MS,
  EXTRA_STOP_DISTANCE,
  EXTRA_STOP_MARGIN,
  EXTRA_WALK_PX_PER_FRAME,
  EXTRA_WALK_SPEED,
  PHOTO_FLASH,
  PHOTO_OFFSET_MS_PER_PX,
  PHOTO_SWAP_MS,
  PHOTO_TURN_MS,
} from '../config/extras';
import { FEET_BODY_HEIGHT, FEET_BODY_WIDTH, IDLE_FRAME_MS, MAX_STEP_MS } from '../config/walk';
import type { Point, Rect } from './collision';
import { readProperty, type MapObject } from './mapObjects';

const POSES = ['frente', 'costas', 'esquerda', 'direita'] as const;
export type ExtraPose = (typeof POSES)[number];

/** Em uma dupla, os dois se revezam: um tira a foto e o outro posa. */
const PHOTO_TURNS = ['primeiro', 'segundo'] as const;
export type PhotoTurn = (typeof PHOTO_TURNS)[number];

/** Figurante como está no mapa. */
export interface ExtraData extends Point {
  /** Linha dele na folha. */
  readonly person: number;
  readonly pose: ExtraPose;
  readonly dances: boolean;
  /** A outra ponta do caminho, na mesma linha ou na mesma coluna; `null` em quem fica parado. */
  readonly walkTo: Point | null;
  /** Quando é a vez dele de tirar a foto; `null` em quem não está em uma dupla. */
  readonly photoTurn: PhotoTurn | null;
  /** Sentado em um banco ou cadeira do mapa. */
  readonly isSeated: boolean;
  /** Profundidade no desenho: a linha dos pés ou, em quem está sentado, a que o mapa pedir. */
  readonly depth: number;
}

// Disposição da folha: uma linha por pessoa; a esquerda é a direita espelhada.
const SHEET_ROWS = 20;
const SHEET_COLUMNS = 27;
const IDLE_COLUMNS: Readonly<Record<ExtraPose, number>> = {
  frente: 0,
  costas: 2,
  direita: 4,
  esquerda: 4,
};
const SEATED_COLUMNS: Readonly<Record<ExtraPose, number>> = {
  frente: 21,
  costas: 23,
  direita: 25,
  esquerda: 25,
};
const DANCE_COLUMNS = { costas: 6, frente: 8 } as const;
/** Caminhada, quadro a quadro. Para baixo e para cima, o quadro parado fica entre um passo e outro. */
const WALK_COLUMNS: Readonly<Record<StrollDirection, readonly number[]>> = {
  left: [10, 11, 12, 13],
  right: [10, 11, 12, 13],
  down: [17, 0, 18, 0],
  up: [19, 2, 20, 2],
};
const PHOTO_COLUMNS = { aiming: 14, flash: 15, posing: 16 } as const;
/** Quadros do repouso, em pé ou sentado, e da dança. */
const LOOP_FRAMES = 2;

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

  const photoValue = readProperty(object, 'foto');
  const photoTurn = PHOTO_TURNS.find((candidate) => candidate === photoValue) ?? null;
  if (photoValue !== undefined && !photoTurn) {
    return fail(`"foto" deve ser ${PHOTO_TURNS.join(' ou ')}`);
  }
  if (photoTurn && (dances || (pose !== 'esquerda' && pose !== 'direita'))) {
    return fail('quem tira foto fica de lado e não dança');
  }

  const toX = readProperty(object, 'ate_x');
  const toY = readProperty(object, 'ate_y');
  const isSeated = readProperty(object, 'sentado') ?? false;
  if (typeof isSeated !== 'boolean') {
    return fail('"sentado" deve ser verdadeiro ou falso');
  }
  if (isSeated && (dances || photoTurn || toX !== undefined || toY !== undefined)) {
    return fail('quem está sentado não dança, não anda nem tira foto');
  }
  const order = readProperty(object, 'ordem');
  if (order !== undefined && !isSeated) {
    return fail('"ordem" só vale para quem está sentado');
  }
  if (order !== undefined && !(typeof order === 'number' && Number.isFinite(order))) {
    return fail('"ordem" deve ser um número');
  }

  const feet = { x: Math.round(x), y: Math.round(y) };
  const shared = { ...feet, person, pose, dances, photoTurn, isSeated, depth: order ?? feet.y };
  if (toX === undefined && toY === undefined) {
    return { ...shared, walkTo: null };
  }
  if (toX !== undefined && toY !== undefined) {
    return fail('use só "ate_x" ou só "ate_y"');
  }
  if (toX !== undefined && !isOtherEnd(toX, feet.x)) {
    return fail('"ate_x" deve ser um inteiro diferente do x do ponto');
  }
  if (toY !== undefined && !isOtherEnd(toY, feet.y)) {
    return fail('"ate_y" deve ser um inteiro diferente do y do ponto');
  }
  if (dances || photoTurn) {
    return fail('quem anda não dança nem tira foto');
  }
  const walkTo = { x: isOtherEnd(toX, feet.x) ? toX : feet.x, y: isOtherEnd(toY, feet.y) ? toY : feet.y };
  return { ...shared, walkTo };
}

function isOtherEnd(value: unknown, start: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value !== start;
}

/** Quadro de quem fica no lugar. `index` é a ordem no mapa, que define a defasagem. */
export function standingFrame(
  { person, pose, dances, isSeated }: Pick<ExtraData, 'person' | 'pose' | 'dances' | 'isSeated'>,
  index: number,
  timeMs: number,
): number {
  const danceColumn = dances && (pose === 'frente' || pose === 'costas') ? DANCE_COLUMNS[pose] : null;
  const column =
    danceColumn === null
      ? (isSeated ? SEATED_COLUMNS : IDLE_COLUMNS)[pose] +
        loopFrame(timeMs + index * EXTRA_IDLE_OFFSET_MS, IDLE_FRAME_MS)
      : danceColumn +
        loopFrame(timeMs + (DANCE_OFFSETS_MS[index % DANCE_OFFSETS_MS.length] ?? 0), DANCE_FRAME_MS);
  return person * SHEET_COLUMNS + column;
}

function loopFrame(timeMs: number, frameMs: number): number {
  return Math.floor(timeMs / frameMs) % LOOP_FRAMES;
}

/** Quadro de quem está em uma dupla de fotos, voltado para a direita. `y` é a linha dos pés, igual nos dois. */
export function photoFrame(
  { person, y }: Pick<ExtraData, 'person' | 'y'>,
  photoTurn: PhotoTurn,
  index: number,
  timeMs: number,
): number {
  const pairMs = timeMs + y * PHOTO_OFFSET_MS_PER_PX;
  const turnMs = pairMs % PHOTO_TURN_MS;
  if (turnMs < PHOTO_SWAP_MS) {
    return standingFrame({ person, pose: 'direita', dances: false, isSeated: false }, index, timeMs);
  }
  const isFirstTurn = Math.floor(pairMs / PHOTO_TURN_MS) % 2 === 0;
  if (isFirstTurn !== (photoTurn === 'primeiro')) {
    return person * SHEET_COLUMNS + PHOTO_COLUMNS.posing;
  }
  const hasFlash = turnMs >= PHOTO_FLASH.startMs && turnMs < PHOTO_FLASH.endMs;
  return person * SHEET_COLUMNS + (hasFlash ? PHOTO_COLUMNS.flash : PHOTO_COLUMNS.aiming);
}

export type StrollDirection = 'left' | 'right' | 'up' | 'down';

const OPPOSITE: Readonly<Record<StrollDirection, StrollDirection>> = {
  left: 'right',
  right: 'left',
  up: 'down',
  down: 'up',
};
const POSE_OF: Readonly<Record<StrollDirection, ExtraPose>> = {
  left: 'esquerda',
  right: 'direita',
  up: 'costas',
  down: 'frente',
};

/** Caminho de ida e volta, em linha reta. */
export interface StrollPath {
  readonly axis: 'x' | 'y';
  /** As duas pontas, no eixo em que anda. */
  readonly min: number;
  readonly max: number;
}

/** A posição dos pés tem fração no eixo em que anda. */
export interface StrollState extends Point {
  readonly direction: StrollDirection;
  /** Pixels andados desde a última parada; 0 quando está parado. */
  readonly walkedPx: number;
  /** Quanto falta da parada na ponta. */
  readonly pauseMs: number;
}

export function strollPath(from: Point, to: Point): StrollPath {
  const axis = from.y === to.y ? 'x' : 'y';
  return { axis, min: Math.min(from[axis], to[axis]), max: Math.max(from[axis], to[axis]) };
}

export function startStroll(from: Point, to: Point): StrollState {
  const { axis } = strollPath(from, to);
  const isForward = to[axis] > from[axis];
  const direction = axis === 'x' ? (isForward ? 'right' : 'left') : isForward ? 'down' : 'up';
  return { x: from.x, y: from.y, direction, walkedPx: 0, pauseMs: 0 };
}

export function stepStroll(
  state: StrollState,
  { axis, min, max }: StrollPath,
  del: Point,
  elapsedMs: number,
): StrollState {
  const stepMs = Math.min(elapsedMs, MAX_STEP_MS);
  if (state.pauseMs > 0) {
    const pauseMs = Math.max(state.pauseMs - stepMs, 0);
    // Só vira ao terminar a parada.
    return pauseMs > 0
      ? { ...state, pauseMs }
      : { ...state, pauseMs, direction: OPPOSITE[state.direction] };
  }
  if (isInTheWay(state, axis, del)) {
    return { ...state, walkedPx: 0 };
  }
  const distance = (EXTRA_WALK_SPEED * stepMs) / 1000;
  const isForward = state.direction === 'right' || state.direction === 'down';
  const end = isForward ? max : min;
  const position = isForward
    ? Math.min(state[axis] + distance, max)
    : Math.max(state[axis] - distance, min);
  return position === end
    ? { ...state, [axis]: position, walkedPx: 0, pauseMs: EXTRA_PAUSE_MS }
    : { ...state, [axis]: position, walkedPx: state.walkedPx + distance };
}

/** Se a Del está logo adiante, na faixa em que ele passa. */
function isInTheWay(state: StrollState, axis: StrollPath['axis'], del: Point): boolean {
  const isForward = state.direction === 'right' || state.direction === 'down';
  const ahead = isForward ? del[axis] - state[axis] : state[axis] - del[axis];
  const beside = axis === 'x' ? Math.abs(del.y - state.y) : Math.abs(del.x - state.x);
  const bodySize = axis === 'x' ? FEET_BODY_HEIGHT : FEET_BODY_WIDTH;
  return ahead > 0 && ahead <= EXTRA_STOP_DISTANCE && beside < bodySize + EXTRA_STOP_MARGIN;
}

/** Quadro de quem anda: caminhada pela distância ou repouso. De lado, voltado para a direita. */
export function strollFrame(
  { walkedPx, direction }: StrollState,
  person: number,
  index: number,
  timeMs: number,
): number {
  const columns = WALK_COLUMNS[direction];
  const column = columns[Math.floor(walkedPx / EXTRA_WALK_PX_PER_FRAME) % columns.length];
  return walkedPx > 0 && column !== undefined
    ? person * SHEET_COLUMNS + column
    : standingFrame({ person, pose: POSE_OF[direction], dances: false, isSeated: false }, index, timeMs);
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

/** Anda até `to` por um eixo só. Chegou quando a posição é a de `to`. */
export function stepErrand(state: StrollState, to: Point, speed: number, elapsedMs: number): StrollState {
  const axis = state.x === to.x ? 'y' : 'x';
  const left = to[axis] - state[axis];
  const px = Math.min((speed * Math.min(elapsedMs, MAX_STEP_MS)) / 1000, Math.abs(left));
  const isForward = left > 0;
  const direction = axis === 'x' ? (isForward ? 'right' : 'left') : isForward ? 'down' : 'up';
  // No fim, o ponto exato: a soma das frações poderia parar ao lado.
  const position = px === Math.abs(left) ? to[axis] : state[axis] + (isForward ? px : -px);
  return { ...state, [axis]: position, direction, walkedPx: state.walkedPx + px };
}
