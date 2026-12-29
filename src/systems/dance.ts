import {
  BEATS_PER_LIGHT,
  CLOCK_JUMP_MS,
  HIT_WINDOW_BEATS,
  LEAD_BEATS,
  LIGHT_TRAVEL_BEATS,
} from '../config/dance';
import { DANCE_FRAME_MS } from '../config/extras';

/** A soma dos quadros pode parar um fio antes da batida inteira. */
const ROUNDING = 1e-6;

export type DanceSide = 'left' | 'right';

/** Uma sequência da dança em andamento. Errar não tira nada: as luzes seguem até somar os acertos. */
export interface DanceState {
  readonly sides: readonly DanceSide[];
  /** Batidas desde o começo da sequência; a parte inteira muda junto com a batida da música. */
  readonly beat: number;
  /** Última leitura do relógio da música (`SoundScene.danceMs`). */
  readonly clockMs: number;
  /** Número da próxima luz a chegar. */
  readonly next: number;
  readonly hits: number;
  /** A última luz que chegou ou passou. */
  readonly last: DanceStep | null;
}

export interface DanceStep {
  readonly side: DanceSide;
  readonly isHit: boolean;
  /** Quando foi decidida. */
  readonly beat: number;
}

export interface DanceLight {
  readonly side: DanceSide;
  /** 0 na ponta da faixa e 1 em cima da tecla. */
  readonly progress: number;
}

export function startDance(sides: readonly DanceSide[], clockMs: number): DanceState {
  return { sides, beat: beatFraction(clockMs), clockMs, next: 0, hits: 0, last: null };
}

export function isDanceDone({ hits, sides }: DanceState): boolean {
  return hits >= sides.length;
}

/** Acompanha a música. A luz que passou da folga conta como perdida. */
export function tickDance(state: DanceState, clockMs: number): DanceState {
  const beat = nextBeat(state, clockMs);
  const moved = { ...state, beat, clockMs };
  return !isDanceDone(state) && beat > landingBeat(state.next) + HIT_WINDOW_BEATS
    ? settle(moved, false)
    : moved;
}

/** Aperto de um dos lados. Fora da folga da próxima luz, não faz nada. */
export function pressDance(state: DanceState, side: DanceSide): DanceState {
  const isOnTime = Math.abs(state.beat - landingBeat(state.next)) <= HIT_WINDOW_BEATS;
  return isDanceDone(state) || !isOnTime ? state : settle(state, side === sideOf(state, state.next));
}

/** As luzes na faixa agora, da mais perto da tecla para a mais longe. */
export function visibleLights(state: DanceState): DanceLight[] {
  if (isDanceDone(state)) {
    return [];
  }
  const lights: DanceLight[] = [];
  for (let light = state.next; ; light++) {
    const remaining = landingBeat(light) - state.beat;
    if (remaining >= LIGHT_TRAVEL_BEATS) {
      return lights;
    }
    lights.push({
      side: sideOf(state, light),
      progress: Math.min(1 - remaining / LIGHT_TRAVEL_BEATS, 1),
    });
  }
}

function settle(state: DanceState, isHit: boolean): DanceState {
  return {
    ...state,
    next: state.next + 1,
    hits: state.hits + (isHit ? 1 : 0),
    last: { side: sideOf(state, state.next), isHit, beat: state.beat },
  };
}

function sideOf({ sides }: DanceState, light: number): DanceSide {
  return sides[light % sides.length] ?? 'left';
}

function landingBeat(light: number): number {
  return LEAD_BEATS + light * BEATS_PER_LIGHT;
}

/** Quando a música recomeça, ou o som entra no meio, segue da batida seguinte, ainda no compasso. */
function nextBeat({ beat, clockMs: before }: DanceState, clockMs: number): number {
  const elapsed = clockMs - before;
  return elapsed < 0 || elapsed > CLOCK_JUMP_MS
    ? Math.floor(beat + ROUNDING) + 1 + beatFraction(clockMs)
    : beat + elapsed / DANCE_FRAME_MS;
}

function beatFraction(clockMs: number): number {
  return (clockMs % DANCE_FRAME_MS) / DANCE_FRAME_MS;
}
