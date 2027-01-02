import { MISSION_DONE_MS } from '../config/missions';
import { MISSION_STEPS, type MissionEvent, type MissionStep } from '../data/missions';

export interface MissionState {
  /** Posição do passo atual na lista; igual ao tamanho dela quando tudo acabou. */
  readonly index: number;
  /** Missão que acabou de terminar, enquanto o aviso está na tela. */
  readonly completed: string | null;
  readonly remainingMs: number;
}

export const FIRST_STEP: MissionState = { index: 0, completed: null, remainingMs: 0 };

/** No passo que `event` conclui, com os anteriores feitos. */
export function stateAt(event: MissionEvent): MissionState {
  return { ...FIRST_STEP, index: MISSION_STEPS.findIndex(({ doneBy }) => doneBy === event) };
}

/** `null` depois do último passo. */
export function currentStep(
  state: MissionState,
  steps: readonly MissionStep[] = MISSION_STEPS,
): MissionStep | null {
  return steps[state.index] ?? null;
}

/** Só o evento do passo atual avança. Um aviso que já está na tela continua até o fim do tempo. */
export function advance(
  state: MissionState,
  event: MissionEvent,
  steps: readonly MissionStep[] = MISSION_STEPS,
): MissionState {
  const step = currentStep(state, steps);
  if (step?.doneBy !== event) return state;

  const index = state.index + 1;
  if (steps[index]?.mission === step.mission) return { ...state, index };
  return { index, completed: step.mission, remainingMs: MISSION_DONE_MS };
}

/** Conta o tempo do aviso e o tira da tela no fim. */
export function tickMissions(state: MissionState, elapsedMs: number): MissionState {
  if (state.completed === null) return state;
  const remainingMs = state.remainingMs - elapsedMs;
  if (remainingMs > 0) return { ...state, remainingMs };
  return { ...state, completed: null, remainingMs: 0 };
}
