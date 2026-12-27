import type { Point } from './collision';
import type { Direction } from './walk';

/** Direção do dedo a partir do meio do direcional; `null` no miolo, onde um toque não anda. */
export function padDirection({ x, y }: Point, deadRadius: number): Direction | null {
  if (Math.hypot(x, y) < deadRadius) {
    return null;
  }
  if (Math.abs(x) > Math.abs(y)) {
    return x < 0 ? 'left' : 'right';
  }
  return y < 0 ? 'up' : 'down';
}
