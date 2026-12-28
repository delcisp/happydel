import { GREET_DISTANCE, GREET_EXIT_MARGIN, GREET_MS, TALK_DISTANCE, TALK_DISTANCE_AHEAD } from '../config/talk';
import type { Talk } from '../data/npcs';
import type { Point } from './collision';
import type { Direction } from './walk';

/** Quem pode conversar, no ponto dos pés. */
export interface Talker extends Point {
  readonly id: string;
  readonly talk: Talk | null;
}

export interface Conversation {
  readonly id: string;
  readonly talk: Talk;
  /** Quantas falas já passaram. */
  readonly page: number;
  /** Posição da escolha marcada em `talk.choices`. */
  readonly selected: number;
}

export type TalkAction = 'interact' | 'confirm' | 'close' | 'previous' | 'next';

/** "Oi!" da mesa: `remainingMs` acima de zero mostra os balões. */
export interface Greeting {
  readonly isNear: boolean;
  readonly remainingMs: number;
}

const KEY_ACTIONS: Readonly<Record<string, TalkAction>> = {
  e: 'interact',
  enter: 'confirm',
  ' ': 'confirm',
  escape: 'close',
  arrowleft: 'previous',
  a: 'previous',
  arrowright: 'next',
  d: 'next',
};

/** O que a tecla faz nas conversas, a partir de `KeyboardEvent.key`. */
export function talkAction(key: string): TalkAction | null {
  return KEY_ACTIONS[key.toLowerCase()] ?? null;
}

export function distance(from: Point, to: Point): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

/**
 * Com quem a Del falaria: alguém com fala. Quem está para onde ela olha vem antes e pode estar um
 * pouco mais longe; entre iguais, o mais próximo.
 */
export function nearestTalker<T extends Talker>(
  feet: Point,
  facing: Direction,
  talkers: readonly T[],
): T | null {
  const within = (reach: number): T[] =>
    talkers.filter((talker) => talker.talk && distance(feet, talker) <= reach);
  const ahead = within(TALK_DISTANCE_AHEAD).filter((talker) => directionTo(feet, talker) === facing);
  const [nearest] = (ahead.length > 0 ? ahead : within(TALK_DISTANCE)).sort(
    (a, b) => distance(feet, a) - distance(feet, b),
  );
  return nearest ?? null;
}

/**
 * Conversa depois de `action`; `null` é nenhuma aberta. Com mais falas, confirmar passa para a próxima.
 * Uma ação ou abre ou fecha, nunca os dois, então a tecla que fecha não reabre.
 */
export function nextConversation(
  current: Conversation | null,
  action: TalkAction,
  nearest: Talker | null,
): Conversation | null {
  if (!current) {
    return action === 'interact' && nearest?.talk
      ? { id: nearest.id, talk: nearest.talk, page: 0, selected: 0 }
      : null;
  }
  if (action === 'close') {
    return null;
  }
  const isLast = isLastPage(current);
  if (action !== 'previous' && action !== 'next') {
    return isLast ? null : { ...current, page: current.page + 1 };
  }
  if (!isLast) {
    return current;
  }
  const selected = current.selected + (action === 'next' ? 1 : -1);
  return current.talk.choices[selected] === undefined ? current : { ...current, selected };
}

export function isLastPage({ talk, page }: Conversation): boolean {
  return page >= (talk.more?.length ?? 0);
}

/** Lado para onde quem está em `from` olha para ver `to`. */
export function directionTo(from: Point, to: Point): Direction {
  const x = to.x - from.x;
  const y = to.y - from.y;
  if (Math.abs(x) > Math.abs(y)) {
    return x < 0 ? 'left' : 'right';
  }
  return y < 0 ? 'up' : 'down';
}

export function stepGreeting(
  { isNear, remainingMs }: Greeting,
  feet: Point,
  friends: readonly Point[],
  elapsedMs: number,
): Greeting {
  const reach = GREET_DISTANCE + (isNear ? GREET_EXIT_MARGIN : 0);
  const isNearNow = friends.some((friend) => distance(feet, friend) <= reach);
  return {
    isNear: isNearNow,
    remainingMs: isNearNow && !isNear ? GREET_MS : Math.max(0, remainingMs - elapsedMs),
  };
}
