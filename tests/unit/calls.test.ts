import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CALL_GAP_MS, CALL_HEAD_HEIGHT, CALL_MS, CALL_NEAR_DISTANCE } from '../../src/config/calls';
import { VENDOR_CALLS } from '../../src/data/calls';
import { NO_CALLS, stepCalls, type Caller, type CallState } from '../../src/systems/calls';

const view = { x: 0, y: 0, width: 480, height: 270 };
const feet = { x: 100, y: 150 };
const near: Caller = { x: 140, y: 150, lines: ['aaa', 'bbb'] };
const far: Caller = { x: 400, y: 150, lines: ['ccc', 'ddd'] };
const STEP_MS = 100;

/** As falas na ordem em que aparecem, com o estado do fim. */
function listen(
  callers: readonly Caller[],
  durationMs: number,
  from: CallState = NO_CALLS,
): { heard: { line: string; isNear: boolean }[]; state: CallState } {
  const heard: { line: string; isNear: boolean }[] = [];
  let state = from;
  for (let elapsed = 0; elapsed < durationMs; elapsed += STEP_MS) {
    const next = stepCalls(state, feet, view, callers, false, STEP_MS);
    if (next.current && !state.current) {
      heard.push({ line: next.current.line, isNear: next.current.isNear });
    }
    state = next;
  }
  return { heard, state };
}

const ROUND_MS = CALL_MS + CALL_GAP_MS;

describe('chamadas das barracas', () => {
  it('sem falas, ninguém chama', () => {
    expect(listen([], ROUND_MS * 3).heard).toEqual([]);
    expect(listen([{ ...near, lines: [] }], ROUND_MS * 3).heard).toEqual([]);
  });

  it('uma barraca alterna as falas sem repetir a última', () => {
    const { heard } = listen([near], ROUND_MS * 4 + STEP_MS);
    expect(heard.map(({ line }) => line)).toEqual(['aaa', 'bbb', 'aaa', 'bbb']);
  });

  it('as barracas se revezam: balão de perto, texto pequeno de longe', () => {
    expect(far.x - feet.x).toBeGreaterThan(CALL_NEAR_DISTANCE);
    const { heard } = listen([far, near], ROUND_MS * 4 + STEP_MS);
    expect(heard).toEqual([
      { line: 'aaa', isNear: true },
      { line: 'ccc', isNear: false },
      { line: 'bbb', isNear: true },
      { line: 'ddd', isNear: false },
    ]);
  });

  it('some sozinha e deixa o silêncio entre uma e outra', () => {
    const { state } = listen([near], CALL_GAP_MS);
    expect(state.current?.line).toBe('aaa');
    const { state: after } = listen([near], CALL_MS, state);
    expect(after).toMatchObject({ current: null, waitMs: CALL_GAP_MS });
    expect(listen([near], CALL_GAP_MS - STEP_MS, after).heard).toEqual([]);
  });

  it('fora da tela ninguém chama, e quem sai dela se cala', () => {
    expect(listen([{ ...near, x: 600 }], ROUND_MS * 2).heard).toEqual([]);
    const { state } = listen([near], CALL_GAP_MS);
    const away = { ...view, x: 300 };
    expect(stepCalls(state, feet, away, [near], false, STEP_MS).current).toBeNull();
  });

  it('no alto da tela, só chama quem está com a cabeça à mostra', () => {
    expect(listen([{ ...near, y: CALL_HEAD_HEIGHT - 1 }], ROUND_MS * 2).heard).toEqual([]);
    expect(listen([{ ...near, y: CALL_HEAD_HEIGHT }], ROUND_MS).heard).toHaveLength(1);
  });

  it('durante uma conversa ou a vista, cala e só volta depois do silêncio', () => {
    const { state } = listen([near], CALL_GAP_MS);
    const quiet = stepCalls(state, feet, view, [near], true, STEP_MS);
    expect(quiet).toMatchObject({ current: null, waitMs: CALL_GAP_MS });
    expect(listen([near], CALL_GAP_MS + STEP_MS, quiet).heard.map(({ line }) => line)).toEqual(['bbb']);
  });

  it('toda fala do jogo está em GAME_DESIGN.md, letra por letra', () => {
    const design = readFileSync(new URL('../../GAME_DESIGN.md', import.meta.url), 'utf8');
    for (const line of VENDOR_CALLS.flatMap(({ lines }) => lines)) {
      expect(design).toContain(`"${line}"`);
    }
  });
});
