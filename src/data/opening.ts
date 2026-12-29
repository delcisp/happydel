/** Fala da abertura ou do final. */
export interface OpeningLine {
  readonly speaker: string;
  /** Linha da folha de retratos; `null` quando a pessoa já está na tela. */
  readonly portraitRow: number | null;
  readonly text: string;
}

/** Falas da Delciane, letra por letra (GAME_DESIGN.md). */
export const DRIVER_LINE: OpeningLine = { speaker: 'Motorista', portraitRow: 0, text: 'É aqui?' };
export const DEL_LINE: OpeningLine = { speaker: 'Del', portraitRow: null, text: 'Sim, é aqui!' };
