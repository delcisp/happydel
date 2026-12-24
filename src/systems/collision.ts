import { FEET_BODY_HEIGHT, FEET_BODY_WIDTH } from '../config/walk';

/** Retângulo do mapa, em pixels; `x` e `y` são o canto superior esquerdo. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** O que esbarra de quem está com os pés em `x`, `y`: centrado em `x` e acima de `y`. */
export function feetBodyAt({ x, y }: Point): Rect {
  return {
    x: x - FEET_BODY_WIDTH / 2,
    y: y - FEET_BODY_HEIGHT,
    width: FEET_BODY_WIDTH,
    height: FEET_BODY_HEIGHT,
  };
}

/**
 * Até onde os pés chegam andando de `from` a `to` em um só eixo.
 *
 * Confere todo o caminho, não só a chegada: para encostada no primeiro obstáculo, por mais fino
 * que seja e por maior que seja o passo. A posição é a dos pés: o corpo fica centrado em `x` e
 * acima de `y`. Um obstáculo em que ela já esteja dentro não a prende.
 */
export function sweepFeet(from: Point, to: Point, obstacles: readonly Rect[]): Point {
  const half = FEET_BODY_WIDTH / 2;
  let { x, y } = to;

  for (const { x: left, y: top, width, height } of obstacles) {
    const right = left + width;
    const bottom = top + height;
    if (y === from.y && from.y > top && from.y - FEET_BODY_HEIGHT < bottom) {
      if (x > from.x && from.x + half <= left) {
        x = Math.min(x, left - half);
      } else if (x < from.x && from.x - half >= right) {
        x = Math.max(x, right + half);
      }
    } else if (x === from.x && from.x + half > left && from.x - half < right) {
      if (y > from.y && from.y <= top) {
        y = Math.min(y, top);
      } else if (y < from.y && from.y - FEET_BODY_HEIGHT >= bottom) {
        y = Math.max(y, bottom + FEET_BODY_HEIGHT);
      }
    }
  }
  return { x, y };
}
