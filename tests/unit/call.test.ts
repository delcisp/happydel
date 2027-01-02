import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GUEST_DISTANCE, GUESTS, LATECOMERS } from '../../src/config/call';
import { CALL_TALKS, CROWD_TALK } from '../../src/data/call';
import { feetBodyAt, type Point, type Rect } from '../../src/systems/collision';
import { readExtras } from '../../src/systems/extras';
import { findPoint, readPoints, readRects } from '../../src/systems/mapObjects';
import { distance } from '../../src/systems/talk';
import { DIALOGUE_MAX_LINES, DIALOGUE_TEXT_WIDTH } from '../../src/ui/dialogueBox';
import { buildFont } from './fakeFont';

const map = JSON.parse(
  readFileSync(new URL('../../public/assets/maps/largo.tmj', import.meta.url), 'utf8'),
) as { layers: { name: string; objects?: Parameters<typeof readPoints>[0] }[] };
const objectsOf = (layer: string) => map.layers.find(({ name }) => name === layer)?.objects ?? [];
const walls = readRects(objectsOf('colisao'));
const extras = readExtras(objectsOf('figurantes'));
const place = findPoint(readPoints(objectsOf('pontos')), 'publico');
const camera = findPoint(readPoints(objectsOf('pontos')), 'foto_camera');

const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const isFree = (feet: Rect): boolean => !walls.some((wall) => overlaps(feet, wall));
/** O chão que os pés varrem de um ponto ao outro, em linha reta. */
const sweep = (from: Point, to: Point): Rect => {
  const [a, b] = [feetBodyAt(from), feetBodyAt(to)];
  const [x, y] = [Math.min(a.x, b.x), Math.min(a.y, b.y)];
  return { x, y, width: Math.max(a.x, b.x) + a.width - x, height: Math.max(a.y, b.y) + a.height - y };
};

const lines = [
  ...CALL_TALKS.flatMap(({ invite, story, leave }) => [invite, story, leave]),
  ...CROWD_TALK,
];

describe('a missão da cúpula', () => {
  it.each(lines)('"%s" está em GAME_DESIGN.md e cabe na caixa', (line) => {
    const design = readFileSync(new URL('../../GAME_DESIGN.md', import.meta.url), 'utf8');
    expect(design).toContain(`"${line}"`);
    const { chars } = buildFont();
    let rows = 1;
    let used = 0;
    for (const word of line.split(' ')) {
      const width = [...`${word} `].reduce(
        (sum, char) => sum + (chars[char.charCodeAt(0)]?.xAdvance ?? 0),
        0,
      );
      if (used + width > DIALOGUE_TEXT_WIDTH) {
        rows++;
        used = 0;
      }
      used += width;
    }
    expect(rows).toBeLessThanOrEqual(DIALOGUE_MAX_LINES);
  });

  it('há uma conversa para cada pessoa, e as quatro estão no mapa, longe umas das outras', () => {
    expect(GUESTS).toHaveLength(CALL_TALKS.length);
    GUESTS.forEach(({ from }, index) => {
      expect(extras.filter((extra) => distance(extra, from) === 0)).toHaveLength(1);
      // Quem tira a foto é alguém parado perto da câmera: não pode ter ido embora.
      expect(distance(from, camera)).toBeGreaterThan(200);
      for (const other of GUESTS.slice(index + 1)) {
        expect(distance(from, other.from)).toBeGreaterThan(2 * GUEST_DISTANCE);
      }
    });
  });

  it('cada caminho vai em linha reta, sem atravessar parede, até junto do público', () => {
    for (const { from, path } of GUESTS) {
      let at: Point = from;
      for (const point of path) {
        expect(point.x === at.x || point.y === at.y).toBe(true);
        expect(walls.filter((wall) => overlaps(sweep(at, point), wall))).toEqual([]);
        at = point;
      }
      expect(distance(at, place)).toBeLessThan(150);
    }
  });

  it('quem chega tem lugar livre, e o caminho até o público continua aberto', () => {
    const arrived = [...LATECOMERS, ...GUESTS.flatMap(({ path }) => path.slice(-1))];
    const seated = extras.map((extra) => feetBodyAt(extra));
    arrived.forEach((spot, index) => {
      const feet = feetBodyAt(spot);
      expect(isFree(feet), `(${spot.x}, ${spot.y}) tem parede`).toBe(true);
      const others = [...seated, ...arrived.slice(index + 1).map((other) => feetBodyAt(other))];
      expect(others.filter((other) => overlaps(feet, other))).toEqual([]);
      expect(overlaps(feet, sweep(place, { x: place.x, y: 900 }))).toBe(false);
    });
  });
});
