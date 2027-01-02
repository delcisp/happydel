/** O que acontece no Largo e pode concluir um passo. */
export type MissionEvent =
  | 'chamou o povo'
  | 'falou com o público'
  | 'aceitou o convite'
  | 'pediu a foto'
  | 'tirou a foto'
  | 'viu a foto'
  | 'olhou o telescópio' | 'acendeu os barcos' | 'voltou para a rua' | `ouviu ${string}`;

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
  {
    mission: 'A cúpula acendeu',
    hint: 'Chame o povo para o show',
    doneBy: 'chamou o povo',
  },
  {
    mission: 'A cúpula acendeu',
    hint: 'Siga a música até o show',
    doneBy: 'falou com o público',
  },
  {
    mission: 'O monumento',
    hint: 'Dê a volta no monumento',
    doneBy: 'acendeu os barcos',
  },
  {
    mission: 'A foto com os amigos',
    hint: 'Encontre seus amigos no Manauara House',
    doneBy: 'aceitou o convite',
  },
  {
    mission: 'A foto com os amigos',
    hint: 'Peça uma foto a alguém por perto',
    doneBy: 'pediu a foto',
  },
  {
    mission: 'A foto com os amigos',
    hint: 'Fique no meio dos amigos',
    doneBy: 'tirou a foto',
  },
  {
    mission: 'A foto com os amigos',
    hint: 'Vá ver a foto',
    doneBy: 'viu a foto',
  },
  // Sempre o último: abre o final.
  {
    mission: 'A volta para casa',
    hint: 'Volte para a Rua 10 de Julho',
    doneBy: 'voltou para a rua',
  },
];
