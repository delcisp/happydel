import { describe, expect, it } from 'vitest';
import {
  DANCE_FRAME_MS,
  DANCE_OFFSETS_MS,
  EXTRA_PAUSE_MS,
  EXTRA_STOP_DISTANCE,
  EXTRA_WALK_PX_PER_FRAME,
  EXTRA_WALK_SPEED,
} from '../../src/config/extras';
import {
  FEET_BODY_HEIGHT,
  FEET_BODY_WIDTH,
  IDLE_FRAME_MS,
  MAX_STEP_MS,
  WALK_SPEED,
} from '../../src/config/walk';
import {
  isInView,
  readExtras,
  standingFrame,
  startStroll,
  stepStroll,
  strollFrame,
  type StrollState,
} from '../../src/systems/extras';

const inMap = (values: Readonly<Record<string, unknown>>) => ({
  name: '',
  x: 100,
  y: 200,
  properties: Object.entries({ pessoa: 0, pose: 'frente', danca: false, ...values })
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => ({ name, value })),
});

describe('readExtras', () => {
  it('lê quem fica parado, quem dança e quem anda', () => {
    expect(
      readExtras([
        inMap({ pessoa: 13, pose: 'costas', danca: true }),
        inMap({ pose: 'direita', ate_x: 40 }),
      ]),
    ).toEqual([
      { x: 100, y: 200, person: 13, pose: 'costas', dances: true, walkToX: null },
      { x: 100, y: 200, person: 0, pose: 'direita', dances: false, walkToX: 40 },
    ]);
  });

  it.each([
    [{ pessoa: undefined }, '"pessoa"'],
    [{ pessoa: 14 }, '"pessoa"'],
    [{ pessoa: 1.5 }, '"pessoa"'],
    [{ pose: 'lado' }, '"pose"'],
    [{ danca: undefined }, '"danca"'],
    [{ danca: 'sim' }, '"danca"'],
    [{ danca: true, pose: 'direita' }, 'de frente ou de costas'],
    [{ ate_x: '300' }, '"ate_x"'],
    [{ ate_x: 100 }, '"ate_x"'],
    [{ ate_x: 300, pessoa: 4 }, '0 a 3 andam'],
    [{ ate_x: 300, danca: true }, 'não dança'],
  ])('recusa %o e diz qual figurante é', (values, problem) => {
    const read = (): unknown => readExtras([inMap({}), inMap(values)]);
    expect(read).toThrow('Figurante 2 do mapa, em (100, 200)');
    expect(read).toThrow(problem);
  });
});

describe('standingFrame', () => {
  it.each([
    ['frente', false, 0],
    ['costas', false, 2],
    ['direita', false, 4],
    ['esquerda', false, 4],
    ['costas', true, 6],
    ['frente', true, 8],
  ] as const)('%s, dançando: %s, alterna os dois quadros', (pose, dances, column) => {
    const frameMs = dances ? DANCE_FRAME_MS : IDLE_FRAME_MS;
    const at = (time: number): number => standingFrame({ person: 2, pose, dances }, 0, time);
    expect([0, frameMs, frameMs * 2].map(at)).toEqual([28 + column, 29 + column, 28 + column]);
  });

  it('todos dançam no mesmo compasso, com defasagem menor que meio quadro', () => {
    expect(new Set(DANCE_OFFSETS_MS).size).toBeGreaterThan(2);
    expect(Math.max(...DANCE_OFFSETS_MS)).toBeLessThan(DANCE_FRAME_MS / 2);
    const columns = Array.from({ length: 36 }, (_, index) =>
      standingFrame({ person: 0, pose: 'frente', dances: true }, index, DANCE_FRAME_MS / 2),
    );
    expect(new Set(columns).size).toBe(1);
  });
});

describe('stepStroll', () => {
  const PATH = { y: 200, minX: 100, maxX: 300 };
  const START = startStroll({ x: 100, walkToX: 300 });
  const FAR = { x: 1000, y: 1000 };

  it('anda mais devagar que a Del, na mesma velocidade em qualquer taxa de quadros', () => {
    expect(EXTRA_WALK_SPEED).toBeLessThan(WALK_SPEED);
    for (const fps of [10, 60, 144]) {
      let state = START;
      for (let i = 0; i < fps * 2; i++) {
        state = stepStroll(state, PATH, FAR, 1000 / fps);
      }
      expect(state.x).toBeCloseTo(100 + EXTRA_WALK_SPEED * 2);
    }
  });

  it('na ponta, para, vira depois da parada e volta até a outra', () => {
    let state: StrollState = { ...START, x: 299 };
    state = stepStroll(state, PATH, FAR, 100);
    expect(state).toEqual({ x: 300, direction: 'right', walkedPx: 0, pauseMs: EXTRA_PAUSE_MS });
    for (let time = 0; time < EXTRA_PAUSE_MS - 100; time += 100) {
      state = stepStroll(state, PATH, FAR, 100);
      expect(state).toMatchObject({ x: 300, direction: 'right' });
    }
    state = stepStroll(state, PATH, FAR, 100);
    expect(state.direction).toBe('left');
    state = stepStroll({ ...state, x: 101 }, PATH, FAR, 100);
    expect(state).toMatchObject({ x: 100, pauseMs: EXTRA_PAUSE_MS });
  });

  it('espera a Del sair do caminho, e só se ela estiver adiante e na mesma altura', () => {
    const at = (x: number, y: number): boolean =>
      stepStroll({ ...START, x: 200, walkedPx: 9 }, PATH, { x, y }, 16).x > 200;
    expect(at(200 + EXTRA_STOP_DISTANCE, 200)).toBe(false);
    expect(at(215, 211)).toBe(false);
    expect(at(200 + EXTRA_STOP_DISTANCE + 1, 200)).toBe(true);
    expect(at(180, 200)).toBe(true);
    expect(at(210, 212)).toBe(true);

    const waiting = stepStroll({ ...START, walkedPx: 9 }, PATH, { x: 120, y: 200 }, 16);
    expect(waiting.walkedPx).toBe(0);
  });

  it('nunca encosta sozinho na Del, nem no maior passo', () => {
    for (let gap = FEET_BODY_WIDTH; gap < 60; gap += 0.25) {
      const del = { x: 200 + gap, y: 200 + FEET_BODY_HEIGHT - 1 };
      const { x } = stepStroll({ ...START, x: 200 }, PATH, del, MAX_STEP_MS);
      expect(del.x - x).toBeGreaterThanOrEqual(FEET_BODY_WIDTH);
    }
  });
});

describe('strollFrame', () => {
  it('troca os quatro quadros pela distância e respira de lado quando para', () => {
    const at = (walkedPx: number, time = 0): number =>
      strollFrame({ x: 0, direction: 'left', walkedPx, pauseMs: 0 }, 1, 0, time);
    const px = EXTRA_WALK_PX_PER_FRAME;
    expect([1, px, px * 2, px * 3, px * 4].map((walked) => at(walked))).toEqual([24, 25, 26, 27, 24]);
    expect([at(0), at(0, IDLE_FRAME_MS)]).toEqual([18, 19]);
  });
});

describe('isInView', () => {
  it('vale enquanto qualquer parte da figura aparece', () => {
    const view = { x: 100, y: 100, width: 480, height: 270 };
    expect(isInView({ x: 300, y: 200 }, view)).toBe(true);
    expect(isInView({ x: 85, y: 200 }, view)).toBe(true);
    expect(isInView({ x: 300, y: 425 }, view)).toBe(true);
    expect(isInView({ x: 80, y: 200 }, view)).toBe(false);
    expect(isInView({ x: 300, y: 430 }, view)).toBe(false);
    expect(isInView({ x: 300, y: 95 }, view)).toBe(false);
  });
});
