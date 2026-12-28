import { describe, expect, it } from 'vitest';
import { padDirection } from '../../src/systems/touchPad';

describe('direcional de toque', () => {
  it.each([
    [{ x: 0, y: -40 }, 'up'],
    [{ x: 10, y: 40 }, 'down'],
    [{ x: -40, y: 12 }, 'left'],
    [{ x: 60, y: -50 }, 'right'],
  ] as const)('%o anda para %s', (finger, direction) => {
    expect(padDirection(finger, 12)).toBe(direction);
  });

  it('no miolo não anda', () => {
    expect(padDirection({ x: 5, y: -8 }, 12)).toBeNull();
  });
});
