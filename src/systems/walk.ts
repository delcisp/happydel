import { IDLE_FRAME_MS, MAX_STEP_MS, WALK_PX_PER_FRAME, WALK_SPEED } from '../config/walk';
import { sweepFeet, type Rect } from './collision';

export type Direction = 'down' | 'left' | 'right' | 'up';

export interface DirectionKey {
  readonly direction: Direction;
  readonly isDown: boolean;
  /** Momento em que foi apertada pela última vez. */
  readonly timeDown: number;
}

/** Onde os pés podem pisar: dentro dos limites e fora dos obstáculos. */
export interface WalkArea {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
  readonly obstacles: readonly Rect[];
}

export interface WalkState {
  /** Posição dos pés, com fração. */
  readonly x: number;
  readonly y: number;
  readonly direction: Direction;
  readonly isWalking: boolean;
  /** Pixels andados desde que saiu do repouso. */
  readonly walkedPx: number;
  /** Tempo parada desde o último passo. */
  readonly idleMs: number;
}

const VECTORS: Readonly<Record<Direction, { readonly x: number; readonly y: number }>> = {
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
};

// Disposição da folha: uma linha por direção; colunas 0-1 em repouso, 2-5 andando.
const SHEET_ROWS: Readonly<Record<Direction, number>> = { down: 0, left: 1, right: 2, up: 3 };
const SHEET_COLUMNS = 6;
const IDLE_FRAMES = 2;
const WALK_FRAMES = 4;

/** Pixels de um ciclo da caminhada, que são dois passos. O pé apoia no primeiro quadro de cada um. */
export const WALK_CYCLE_PX = WALK_PX_PER_FRAME * WALK_FRAMES;

/** Uma direção por vez: vale a última tecla apertada, então nunca há diagonal. */
export function latestDirection(keys: readonly DirectionKey[]): Direction | null {
  let latest: DirectionKey | null = null;
  for (const key of keys) {
    if (key.isDown && (!latest || key.timeDown > latest.timeDown)) {
      latest = key;
    }
  }
  return latest?.direction ?? null;
}

export function stepWalk(
  state: WalkState,
  pressed: Direction | null,
  elapsedMs: number,
  area: WalkArea,
): WalkState {
  const stepMs = Math.min(elapsedMs, MAX_STEP_MS);
  const direction = pressed ?? state.direction;
  const vector = VECTORS[direction];
  const distance = pressed ? (WALK_SPEED * stepMs) / 1000 : 0;
  const target = {
    x: clamp(state.x + vector.x * distance, area.minX, area.maxX),
    y: clamp(state.y + vector.y * distance, area.minY, area.maxY),
  };
  const { x, y } = sweepFeet(state, target, area.obstacles);

  // Contra a borda ou um obstáculo ela não sai do lugar, então fica em repouso em vez de marchar parada.
  const isWalking = x !== state.x || y !== state.y;
  return {
    x,
    y,
    direction,
    isWalking,
    walkedPx: isWalking ? state.walkedPx + distance : 0,
    idleMs: isWalking ? 0 : state.idleMs + stepMs,
  };
}

/** Número do quadro na folha da personagem. */
export function sheetFrame({ direction, isWalking, walkedPx, idleMs }: WalkState): number {
  const column = isWalking
    ? IDLE_FRAMES + (Math.floor(walkedPx / WALK_PX_PER_FRAME) % WALK_FRAMES)
    : Math.floor(idleMs / IDLE_FRAME_MS) % IDLE_FRAMES;
  return SHEET_ROWS[direction] * SHEET_COLUMNS + column;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
