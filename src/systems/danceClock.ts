import { DANCE_FRAME_MS } from '../config/extras';

/**
 * Relógio da dança: cada batida da música vale um quadro (`DANCE_FRAME_MS`), seja qual for o andamento.
 * Fora da música, antes da primeira batida e depois da última, ele fica parado.
 */
export function danceClock(musicSeconds: number, beats: readonly number[]): number {
  const next = beats.findIndex((beat) => beat > musicSeconds);
  if (next === 0) {
    return 0;
  }
  if (next === -1) {
    return (beats.length - 1) * DANCE_FRAME_MS;
  }
  const from = beats[next - 1] ?? 0;
  const to = beats[next] ?? from;
  return (next - 1 + (musicSeconds - from) / (to - from)) * DANCE_FRAME_MS;
}
