import { DANCE_FRAME_MS } from '../config/extras';

/** A banda Casa de Abelha, na ordem das linhas da folha. Cada nome tem um ponto `banda_` no mapa. */
export const BAND = ['vocalista', 'baterista', 'guitarra', 'baixo'] as const;

const SHEET_COLUMNS = 4;
/** Dois quadros da banda para cada quadro da dança: o público balança no compasso dela. */
const BAND_FRAME_MS = DANCE_FRAME_MS / 2;

/** Quadro do músico da linha `row`. Todos tocam juntos. */
export function bandFrame(row: number, timeMs: number): number {
  return row * SHEET_COLUMNS + (Math.floor(timeMs / BAND_FRAME_MS) % SHEET_COLUMNS);
}
