import { describe, expect, it } from 'vitest';
import { IDLE_FRAME_MS, MAX_STEP_MS, WALK_PX_PER_FRAME, WALK_SPEED } from '../../src/config/walk';
import {
  latestDirection,
  sheetFrame,
  stepWalk,
  type Direction,
  type WalkState,
} from '../../src/systems/walk';

const BOUNDS = { minX: 0, maxX: 1000, minY: 0, maxY: 1000, obstacles: [] };
const START: WalkState = {
  x: 500,
  y: 500,
  direction: 'down',
  isWalking: false,
  walkedPx: 0,
  idleMs: 0,
};

function walkFor(ms: number, fps: number, direction: Direction): WalkState {
  let state = START;
  for (let i = 0; i < (ms * fps) / 1000; i++) {
    state = stepWalk(state, direction, 1000 / fps, BOUNDS);
  }
  return state;
}

describe('latestDirection', () => {
  it('vale a última tecla apertada, entre as que continuam apertadas', () => {
    const right = { direction: 'right', isDown: true, timeDown: 10 } as const;
    const up = { direction: 'up', isDown: true, timeDown: 20 } as const;
    expect(latestDirection([right, up])).toBe('up');
    expect(latestDirection([up, right])).toBe('up');
    expect(latestDirection([right, { ...up, isDown: false }])).toBe('right');
    expect(latestDirection([{ ...right, isDown: false }])).toBeNull();
  });
});

describe('stepWalk', () => {
  it.each([
    ['down', 0, 1],
    ['left', -1, 0],
    ['right', 1, 0],
    ['up', 0, -1],
  ] as const)('%s anda só no seu eixo', (direction, x, y) => {
    const next = stepWalk(START, direction, 100, BOUNDS);
    expect(next.x - START.x).toBeCloseTo((x * WALK_SPEED) / 10);
    expect(next.y - START.y).toBeCloseTo((y * WALK_SPEED) / 10);
    expect(next).toMatchObject({ direction, isWalking: true });
  });

  it.each([5, 10, 30, 60, 144])('a %d quadros por segundo percorre a mesma distância', (fps) => {
    expect(walkFor(1000, fps, 'right').x - START.x).toBeCloseTo(WALK_SPEED);
  });

  it('limita o avanço depois de um travamento', () => {
    const next = stepWalk(START, 'right', 60_000, BOUNDS);
    expect(next.x - START.x).toBeCloseTo((WALK_SPEED * MAX_STEP_MS) / 1000);
  });

  it('ao soltar, para na hora e mantém a direção', () => {
    const walking = walkFor(500, 60, 'left');
    const stopped = stepWalk(walking, null, 16, BOUNDS);
    expect(stopped).toMatchObject({ x: walking.x, y: walking.y, direction: 'left' });
    expect(stopped).toMatchObject({ isWalking: false, walkedPx: 0 });
  });

  it('para exatamente no limite e fica em repouso, virada para ele', () => {
    const atEdge = stepWalk({ ...START, x: 999 }, 'right', 100, BOUNDS);
    expect(atEdge.x).toBe(1000);
    expect(stepWalk(atEdge, 'right', 100, BOUNDS)).toMatchObject({
      x: 1000,
      direction: 'right',
      isWalking: false,
    });
  });

  it('encosta no obstáculo e fica em repouso, virada para ele', () => {
    const area = { ...BOUNDS, obstacles: [{ x: 510, y: 490, width: 16, height: 16 }] };
    let state = START;
    for (let i = 0; i < 20; i++) {
      state = stepWalk(state, 'right', 17, area);
    }
    expect(state).toMatchObject({ x: 504, y: 500, direction: 'right', isWalking: false });
  });

  it('no quadro mais lento não atravessa uma parede de 1 px', () => {
    const area = { ...BOUNDS, obstacles: [{ x: 400, y: 505, width: 200, height: 1 }] };
    expect(stepWalk(START, 'down', MAX_STEP_MS, area)).toMatchObject({ x: 500, y: 505 });
  });
});

describe('sheetFrame', () => {
  it.each([
    ['down', 0],
    ['left', 6],
    ['right', 12],
    ['up', 18],
  ] as const)('%s usa a linha que começa em %d', (direction, row) => {
    const idle = [0, 1, 2].map((i) =>
      sheetFrame({ ...START, direction, idleMs: i * IDLE_FRAME_MS }),
    );
    expect(idle).toEqual([row, row + 1, row]);

    const walk = [0, 1, 2, 3, 4].map((i) =>
      sheetFrame({ ...START, direction, isWalking: true, walkedPx: i * WALK_PX_PER_FRAME }),
    );
    expect(walk).toEqual([row + 2, row + 3, row + 4, row + 5, row + 2]);
  });
});
