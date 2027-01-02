import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARRIVAL_BELOW, FRIEND_SPOTS, HELPER_RANGE, HELPER_SPEED } from '../../src/config/photo';
import { FEET_BODY_WIDTH, MAX_STEP_MS } from '../../src/config/walk';
import { NPCS } from '../../src/data/npcs';
import { PHOTO_LINES } from '../../src/data/photo';
import { feetBodyAt, type Point, type Rect } from '../../src/systems/collision';
import { readExtras, stepErrand, type StrollState } from '../../src/systems/extras';
import { findPoint, readPoints, readRects } from '../../src/systems/mapObjects';
import { distance } from '../../src/systems/talk';

const map = JSON.parse(
  readFileSync(new URL('../../public/assets/maps/largo.tmj', import.meta.url), 'utf8'),
) as { layers: { name: string; objects?: Parameters<typeof readPoints>[0] }[] };
const objectsOf = (layer: string) => map.layers.find(({ name }) => name === layer)?.objects ?? [];
const points = readPoints(objectsOf('pontos'));
const place = findPoint(points, 'foto');
const camera = findPoint(points, 'foto_camera');
const collision = readRects(objectsOf('colisao'));
const extras = readExtras(objectsOf('figurantes'));

const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
/** A faixa que os pés varrem em um trecho reto. */
const swept = (from: Point, to: Point): Rect => {
  const a = feetBodyAt(from);
  const b = feetBodyAt(to);
  const [x, y] = [Math.min(a.x, b.x), Math.min(a.y, b.y)];
  return { x, y, width: Math.max(a.x, b.x) + a.width - x, height: Math.max(a.y, b.y) + a.height - y };
};

const spots = FRIEND_SPOTS.map(({ x, y, isSeated }) => ({ x: place.x + x, y: place.y + y, isSeated }));
const friends = spots.map(({ x, y }) => ({ x, y }));
const arrival = { x: place.x, y: place.y + ARRIVAL_BELOW };
const helpers = extras.filter(
  (extra) => !extra.walkTo && !extra.isSeated && !extra.dances && distance(extra, camera) <= HELPER_RANGE,
);

describe('a foto com os amigos', () => {
  it('as falas são as de GAME_DESIGN.md', () => {
    const design = readFileSync(new URL('../../GAME_DESIGN.md', import.meta.url), 'utf8');
    for (const line of Object.values(PHOTO_LINES)) {
      expect(design).toContain(`"${line}"`);
    }
  });

  it('há um lugar para cada amigo, e a Del cabe no meio dos que sentam', () => {
    expect(FRIEND_SPOTS).toHaveLength(NPCS.filter(({ greets }) => greets).length);
    for (const { x, isSeated } of FRIEND_SPOTS) {
      if (isSeated) expect(Math.abs(x)).toBeGreaterThan(FEET_BODY_WIDTH);
    }
  });

  it('os lugares da foto estão livres, e quem senta fica logo à frente do banco', () => {
    const standing = spots.filter(({ isSeated }) => !isSeated);
    for (const spot of [place, camera, arrival, ...standing]) {
      expect(collision.filter((rect) => overlaps(rect, feetBodyAt(spot)))).toEqual([]);
    }
    for (const spot of [place, arrival]) {
      expect(friends.filter((friend) => overlaps(feetBodyAt(friend), feetBodyAt(spot)))).toEqual([]);
    }
    for (const spot of spots.filter(({ isSeated }) => isSeated)) {
      const behind = { x: spot.x, y: spot.y - 4, width: 1, height: 1 };
      expect(collision.some((rect) => overlaps(rect, behind))).toBe(true);
    }
  });

  it('há a quem pedir, e o caminho de cada um até a câmera não atravessa parede nem amigo', () => {
    expect(helpers.length).toBeGreaterThanOrEqual(2);
    for (const { x, y } of helpers) {
      const corner = { x, y: camera.y };
      for (const path of [swept({ x, y }, corner), swept(corner, camera)]) {
        const blocks = [...collision, ...friends.map(feetBodyAt)];
        expect(blocks.filter((rect) => overlaps(rect, path)), `de (${x}, ${y})`).toEqual([]);
      }
    }
  });

  it('quem passeia não cruza a foto', () => {
    const scene = swept({ x: place.x - 48, y: place.y }, { x: place.x + 48, y: camera.y });
    for (const { x, y, walkTo } of extras) {
      if (walkTo) {
        expect(overlaps(swept({ x, y }, walkTo), scene), `de (${x}, ${y})`).toBe(false);
      }
    }
  });
});

describe('quem vai tirar a foto', () => {
  const start: StrollState = { x: 10, y: 20, direction: 'down', walkedPx: 0, pauseMs: 0 };

  it.each([
    [{ x: 40, y: 20 }, 'right'],
    [{ x: -20, y: 20 }, 'left'],
    [{ x: 10, y: 50 }, 'down'],
    [{ x: 10, y: -10 }, 'up'],
  ] as const)('anda até %o, virado para lá, e para no ponto exato', (to, direction) => {
    const first = stepErrand(start, to, HELPER_SPEED, 16);
    expect(first.direction).toBe(direction);
    expect(first.walkedPx).toBeCloseTo(0.96);
    let state = first;
    for (let step = 0; step < 40; step++) state = stepErrand(state, to, HELPER_SPEED, 16);
    expect(state).toMatchObject(to);
    expect(state.walkedPx).toBeCloseTo(30);
  });

  it('um quadro travado não a faz saltar', () => {
    const { x } = stepErrand(start, { x: 500, y: 20 }, HELPER_SPEED, 5000);
    expect(x - start.x).toBeCloseTo((HELPER_SPEED * MAX_STEP_MS) / 1000);
  });
});
