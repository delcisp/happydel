import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FEET_BODY_HEIGHT, FEET_BODY_WIDTH } from '../../src/config/walk';
import { findPoint, readPoints, readRects } from '../../src/systems/mapObjects';

interface MapLayer {
  readonly name: string;
  readonly objects?: Parameters<typeof readPoints>[0];
}

const map = JSON.parse(
  readFileSync(new URL('../../public/assets/maps/largo.tmj', import.meta.url), 'utf8'),
) as { readonly width: number; readonly height: number; readonly layers: readonly MapLayer[] };

const objectsOf = (layer: string): NonNullable<MapLayer['objects']> =>
  map.layers.find(({ name }) => name === layer)?.objects ?? [];

const obstacles = readRects(objectsOf('colisao'));
const points = readPoints(objectsOf('pontos'));
const STEP = 4;
const TILE = 16;
const columns = (map.width * TILE) / STEP + 1;

const isFree = (x: number, y: number): boolean =>
  !obstacles.some(
    (rect) =>
      x + FEET_BODY_WIDTH / 2 > rect.x &&
      x - FEET_BODY_WIDTH / 2 < rect.x + rect.width &&
      y > rect.y &&
      y - FEET_BODY_HEIGHT < rect.y + rect.height,
  );

/** Tudo o que os pés alcançam a pé desde `del_inicio`, em passos de 4 px. */
function findReachable(): { x: number; y: number }[] {
  const start = findPoint(points, 'del_inicio');
  const first = { x: Math.round(start.x / STEP) * STEP, y: Math.round(start.y / STEP) * STEP };
  const seen = new Set<number>();
  const queue: { x: number; y: number }[] = [];
  const visit = (x: number, y: number): void => {
    const id = (y / STEP) * columns + x / STEP;
    const isInside = x >= 0 && y >= 0 && x <= map.width * TILE && y <= map.height * TILE;
    if (isInside && !seen.has(id) && isFree(x, y)) {
      seen.add(id);
      queue.push({ x, y });
    }
  };
  visit(first.x, first.y);
  for (const { x, y } of queue) {
    visit(x + STEP, y);
    visit(x - STEP, y);
    visit(x, y + STEP);
    visit(x, y - STEP);
  }
  return queue;
}

describe('mapa do Largo', () => {
  const reachable = findReachable();

  it.each([
    'manauara_mesa',
    'luiz_felipe',
    'marcos',
    'barraca_boa',
    'barraca_momo',
    'palco',
    'publico',
    'monumento',
    'paroquia_porta',
  ])('a Del chega a pé até %s', (name) => {
    const { x, y } = findPoint(points, name);
    const isNear = reachable.some((at) => Math.hypot(at.x - x, at.y - y) <= 1.5 * TILE);
    expect(isNear).toBe(true);
  });

  it('a Del não entra no Teatro', () => {
    const door = findPoint(points, 'teatro_porta');
    const inside = reachable.filter(({ x, y }) => Math.abs(x - door.x) < 8 * TILE && y <= door.y);
    expect(inside).toEqual([]);
  });

  it('as ruas estão fechadas antes da borda do mapa', () => {
    const atEdge = reachable.filter(
      ({ x, y }) =>
        x < 2 * TILE ||
        y < 2 * TILE ||
        x > (map.width - 2) * TILE ||
        y > (map.height - 2) * TILE,
    );
    expect(atEdge).toEqual([]);
  });

  it('existem só duas barracas', () => {
    const stalls = points.map(({ name }) => name).filter((name) => name.startsWith('barraca'));
    expect(stalls.sort()).toEqual(['barraca_boa', 'barraca_momo']);
  });
});
