import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BEATS_PER_LIGHT, HIT_WINDOW_BEATS, LEAD_BEATS } from '../../src/config/dance';
import { DANCE_FRAME_MS } from '../../src/config/extras';
import { DANCE_ROUNDS } from '../../src/data/dance';
import {
  isDanceDone,
  pressDance,
  startDance,
  tickDance,
  visibleLights,
  type DanceSide,
  type DanceState,
} from '../../src/systems/dance';

const SIDES: readonly DanceSide[] = ['left', 'right', 'right', 'left'];
const other = (side: DanceSide): DanceSide => (side === 'left' ? 'right' : 'left');

/** Leva a dança até a batida pedida, quadro a quadro. */
function danceTo(state: DanceState, beat: number): DanceState {
  let now = state;
  while (now.beat < beat - 1e-6) {
    const step = Math.min((beat - now.beat) * DANCE_FRAME_MS, 16);
    now = tickDance(now, now.clockMs + step);
  }
  return now;
}
const landing = (light: number): number => LEAD_BEATS + light * BEATS_PER_LIGHT;

describe('dança', () => {
  it('quatro acertos na batida completam a sequência', () => {
    let state = startDance(SIDES, 0);
    SIDES.forEach((side, light) => {
      expect(isDanceDone(state)).toBe(false);
      state = pressDance(danceTo(state, landing(light)), side);
      expect(state.last).toMatchObject({ side, isHit: true });
    });
    expect(isDanceDone(state)).toBe(true);
    expect(visibleLights(state)).toEqual([]);
    expect(pressDance(state, 'left')).toBe(state);
  });

  it('vale um pouco antes e um pouco depois, e nada fora disso', () => {
    const start = startDance(SIDES, 0);
    const inside = HIT_WINDOW_BEATS - 0.02;
    expect(pressDance(danceTo(start, landing(0) - inside), 'left').hits).toBe(1);
    expect(pressDance(danceTo(start, landing(0) + inside), 'left').hits).toBe(1);
    const early = danceTo(start, landing(0) - HIT_WINDOW_BEATS - 0.05);
    expect(pressDance(early, 'left')).toBe(early);
  });

  it('errar o lado ou perder a luz não tira acertos, e as luzes continuam', () => {
    let state = pressDance(danceTo(startDance(SIDES, 0), landing(0)), 'left');
    state = pressDance(danceTo(state, landing(1)), other('right'));
    expect(state).toMatchObject({ hits: 1, next: 2, last: { isHit: false } });
    state = danceTo(state, landing(2) + HIT_WINDOW_BEATS + 0.05);
    expect(state).toMatchObject({ hits: 1, next: 3, last: { side: 'right', isHit: false } });
    // A sequência recomeça do primeiro lado depois do último.
    state = pressDance(danceTo(state, landing(3)), 'left');
    expect(pressDance(danceTo(state, landing(4)), 'left').hits).toBe(3);
  });

  it('a luz chega à tecla exatamente na batida da música', () => {
    const state = danceTo(startDance(SIDES, 3 * DANCE_FRAME_MS + 200), landing(0));
    expect(visibleLights(state)[0]).toMatchObject({ side: 'left' });
    expect(visibleLights(state)[0]?.progress).toBeCloseTo(1);
    const beats = state.clockMs / DANCE_FRAME_MS;
    expect(beats).toBeCloseTo(Math.round(beats));
  });

  it('a música que recomeça não salta nem volta luzes', () => {
    const before = danceTo(startDance(SIDES, 279 * DANCE_FRAME_MS), 5);
    const after = tickDance(before, 90);
    expect(after.beat).toBeCloseTo(6.2);
    expect(tickDance(after, 106).beat).toBeCloseTo(6.2 + 16 / DANCE_FRAME_MS);
  });

  it('com a música parada, a dança espera', () => {
    const state = danceTo(startDance(SIDES, 0), 3);
    expect(tickDance(state, state.clockMs).beat).toBe(state.beat);
  });

  it('as falas do público são as de GAME_DESIGN.md', () => {
    const design = readFileSync(new URL('../../GAME_DESIGN.md', import.meta.url), 'utf8');
    expect(DANCE_ROUNDS).toHaveLength(4);
    for (const { line, sides } of DANCE_ROUNDS) {
      expect(design).toContain(`"${line}"`);
      expect(new Set(sides).size).toBe(2);
    }
  });
});
