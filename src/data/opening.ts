/** Quem fala na abertura; o número é a linha da folha de retratos. */
export interface OpeningLine {
  readonly speaker: string;
  readonly portraitRow: number;
  readonly text: string;
}

/** Falas da Delciane, letra por letra (GAME_DESIGN.md). */
export const DRIVER_LINE: OpeningLine = { speaker: 'Motorista', portraitRow: 0, text: 'É aqui?' };
export const DEL_LINE: OpeningLine = { speaker: 'Del', portraitRow: 1, text: 'Sim, é aqui!' };
