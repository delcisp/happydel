import { CALL_GAP_MS, CALL_HEAD_HEIGHT, CALL_MS, CALL_NEAR_DISTANCE, CALL_VIEW_MARGIN } from '../config/calls';
import type { Point, Rect } from './collision';
import { distance } from './talk';

/** Dono de barraca, no ponto dos pés. */
export interface Caller extends Point {
  readonly lines: readonly string[];
}

export interface Call {
  /** Posição de quem chama na lista. */
  readonly caller: number;
  readonly line: string;
  /** De perto, balão; de longe, texto pequeno. Decidido quando a chamada começa. */
  readonly isNear: boolean;
  readonly remainingMs: number;
}

export interface CallState {
  /** Uma por vez no mapa inteiro. */
  readonly current: Call | null;
  readonly waitMs: number;
  readonly lastCaller: number | null;
  /** Quantas vezes cada um já chamou. */
  readonly counts: readonly number[];
}

export const NO_CALLS: CallState = { current: null, waitMs: CALL_GAP_MS, lastCaller: null, counts: [] };

/** No alto da tela, a cabeça precisa aparecer: sem ela, a fala parece sair de outra barraca. */
function isOnScreen({ x, y }: Point, view: Rect): boolean {
  return (
    x >= view.x + CALL_VIEW_MARGIN &&
    x <= view.x + view.width - CALL_VIEW_MARGIN &&
    y >= view.y + CALL_HEAD_HEIGHT &&
    y <= view.y + view.height
  );
}

/**
 * Passa o tempo das chamadas. `isQuiet` cala todas, como em uma conversa. Chama quem está na tela,
 * o mais perto da Del, de preferência sem ser o último que chamou.
 */
export function stepCalls(
  state: CallState,
  feet: Point,
  view: Rect,
  callers: readonly Caller[],
  isQuiet: boolean,
  elapsedMs: number,
): CallState {
  const { current, lastCaller, counts } = state;
  if (isQuiet) {
    return { ...state, current: null, waitMs: CALL_GAP_MS };
  }
  if (current) {
    const caller = callers[current.caller];
    const remainingMs = current.remainingMs - elapsedMs;
    return caller && remainingMs > 0 && isOnScreen(caller, view)
      ? { ...state, current: { ...current, remainingMs } }
      : { ...state, current: null, waitMs: CALL_GAP_MS };
  }
  const waitMs = Math.max(0, state.waitMs - elapsedMs);
  if (waitMs > 0) {
    return { ...state, waitMs };
  }

  const heard = callers
    .map((caller, index) => ({ caller, index, reach: distance(feet, caller) }))
    .filter(({ caller }) => caller.lines.length > 0 && isOnScreen(caller, view))
    .sort((a, b) => a.reach - b.reach);
  const next = heard.find(({ index }) => index !== lastCaller) ?? heard[0];
  if (!next) {
    return { ...state, waitMs };
  }
  const { caller, index, reach } = next;
  const count = counts[index] ?? 0;
  return {
    current: {
      caller: index,
      line: caller.lines[count % caller.lines.length] ?? '',
      isNear: reach <= CALL_NEAR_DISTANCE,
      remainingMs: CALL_MS,
    },
    waitMs: 0,
    lastCaller: index,
    counts: callers.map((_, at) => (counts[at] ?? 0) + (at === index ? 1 : 0)),
  };
}
