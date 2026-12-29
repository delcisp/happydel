/** O que acontece no Largo e pode concluir um passo. */
export type MissionEvent = 'olhou o telescópio' | `ouviu ${string}`;

export interface MissionStep {
  /** Nome da missão; passos seguidos com o mesmo nome são da mesma missão. */
  readonly mission: string;
  /** Dica no alto da tela. */
  readonly hint: string;
  readonly doneBy: MissionEvent;
}

/** Passos das missões, em ordem. Só o atual conta; o passeio continua livre. */
export const MISSION_STEPS: readonly MissionStep[] = [
  {
    mission: 'O Teatro Amazonas',
    hint: 'Olhe o Teatro pelo telescópio',
    doneBy: 'olhou o telescópio',
  },
  {
    mission: 'O Teatro Amazonas',
    hint: 'Fale com o Marcos, no Teatro',
    doneBy: 'ouviu marcos',
  },
];
