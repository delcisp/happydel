import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { TELESCOPE_DISTANCE, VIEW_GLOW } from '../config/telescope';
import type { Point } from './collision';
import { distance, type Talker } from './talk';

/** Se a tecla E é do telescópio: ele está ao alcance e ninguém com fala está mais perto. */
export function isTelescopeNearest(
  feet: Point,
  telescope: Point,
  talkers: readonly Talker[],
): boolean {
  const reach = distance(feet, telescope);
  return (
    reach <= TELESCOPE_DISTANCE &&
    !talkers.some((talker) => talker.talk && distance(feet, talker) < reach)
  );
}

/** Raio do círculo da luneta, em pixels da tela: em 1, passa dos cantos. */
export function irisRadius(progress: number): number {
  const share = progress * progress * (3 - 2 * progress);
  return Math.ceil(share * (Math.hypot(GAME_WIDTH, GAME_HEIGHT) / 2 + 1));
}

/** Meia largura do círculo na linha `row` da tela; 0 fora dele. */
export function irisHalfWidth(radius: number, row: number): number {
  const fromCenter = row + 0.5 - GAME_HEIGHT / 2;
  return Math.round(Math.sqrt(Math.max(0, radius * radius - fromCenter * fromCenter)));
}

/** Opacidade do brilho da vista. */
export function glowAlpha(timeMs: number): number {
  const { min, max, periodMs } = VIEW_GLOW;
  return min + (max - min) * (0.5 + Math.sin((timeMs / periodMs) * Math.PI * 2) / 2);
}
