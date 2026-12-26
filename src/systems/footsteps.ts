import { FOOTSTEP_GAP_MS, FOOTSTEP_VARIATION_DB, FOOTSTEP_VOLUME } from '../config/sound';
import { FOOTSTEPS } from '../data/audio';
import { WALK_CYCLE_PX } from './walk';

export interface Footstep {
  /** Fatia de `passos.mp3`. */
  readonly slice: number;
  readonly volume: number;
}

export interface FootstepState {
  /** `walkedPx` da Del no quadro anterior. */
  readonly walkedPx: number;
  /** Tempo desde o último passo ouvido. */
  readonly sinceMs: number;
  readonly last: Footstep | null;
}

export const NO_FOOTSTEPS: FootstepState = { walkedPx: 0, sinceMs: Infinity, last: null };

/**
 * Um passo ouvido por ciclo da caminhada, a começar pela saída. Há um passo novo quando `last` muda.
 * O intervalo mínimo evita dois colados quando ela para e sai de novo.
 */
export function stepFootsteps(
  state: FootstepState,
  walkedPx: number,
  elapsedMs: number,
  random: () => number,
): FootstepState {
  const sinceMs = state.sinceMs + elapsedMs;
  const isLanding = cycleOf(walkedPx) > (walkedPx < state.walkedPx ? 0 : cycleOf(state.walkedPx));
  if (!isLanding || sinceMs < FOOTSTEP_GAP_MS) {
    return { ...state, walkedPx, sinceMs };
  }
  const { min, max } = FOOTSTEP_VARIATION_DB;
  const last = {
    slice: nextSlice(state.last, random()),
    volume: FOOTSTEP_VOLUME * 10 ** ((min + (max - min) * random()) / 20),
  };
  return { walkedPx, sinceMs: 0, last };
}

/** 0 parada, 1 no primeiro ciclo e assim por diante. */
function cycleOf(walkedPx: number): number {
  return walkedPx > 0 ? Math.floor(walkedPx / WALK_CYCLE_PX) + 1 : 0;
}

/** Qualquer fatia, menos a que acabou de tocar. */
function nextSlice(last: Footstep | null, share: number): number {
  const { slices } = FOOTSTEPS;
  return last
    ? (last.slice + 1 + Math.floor(share * (slices - 1))) % slices
    : Math.floor(share * slices);
}
