import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOAT_DISTANCE, BOAT_OFFSETS } from '../../src/config/monument';
import { BOAT_POINTS, BOAT_TALKS, BOATS, MONUMENT_LINES } from '../../src/data/monument';
import { feetBodyAt } from '../../src/systems/collision';
import { findPoint, readPoints, readRects } from '../../src/systems/mapObjects';
import { distance } from '../../src/systems/talk';
import { CHOICE_CHROME, DIALOGUE_MAX_LINES, DIALOGUE_TEXT_WIDTH } from '../../src/ui/dialogueBox';
import { buildFont } from './fakeFont';

const map = JSON.parse(
  readFileSync(new URL('../../public/assets/maps/largo.tmj', import.meta.url), 'utf8'),
) as { layers: { name: string; objects?: Parameters<typeof readPoints>[0] }[] };
const objectsOf = (layer: string) => map.layers.find(({ name }) => name === layer)?.objects ?? [];
const sides = BOATS.map((boat) => findPoint(readPoints(objectsOf('pontos')), BOAT_POINTS[boat]));

const talks = BOATS.map((boat) => BOAT_TALKS[boat]);
const lines = [
  ...talks.flatMap(({ clue, right, memory }) => [clue, right, memory]),
  ...MONUMENT_LINES.intro,
  MONUMENT_LINES.wrong,
  ...MONUMENT_LINES.done,
];
const { chars } = buildFont();
const widthOf = (text: string): number =>
  [...text].reduce((sum, char) => sum + (chars[char.charCodeAt(0)]?.xAdvance ?? 0), 0);

describe('a missão do monumento', () => {
  it.each(lines)('"%s" está em GAME_DESIGN.md e cabe na caixa', (line) => {
    const design = readFileSync(new URL('../../GAME_DESIGN.md', import.meta.url), 'utf8');
    expect(design).toContain(`"${line}"`);
    let rows = 1;
    let used = 0;
    for (const word of line.split(' ')) {
      const width = widthOf(`${word} `);
      if (used + width > DIALOGUE_TEXT_WIDTH) {
        rows++;
        used = 0;
      }
      used += width;
    }
    expect(rows).toBeLessThanOrEqual(DIALOGUE_MAX_LINES);
  });

  it('cada barco tem duas respostas, uma delas a certa, e elas cabem lado a lado', () => {
    for (const { choices, answer } of talks) {
      expect(new Set(choices).size).toBe(2);
      expect(choices).toContain(answer);
      const row = choices.reduce((sum, choice) => sum + widthOf(choice) + CHOICE_CHROME, 0);
      expect(row).toBeLessThanOrEqual(DIALOGUE_TEXT_WIDTH);
    }
  });

  it('a certa não fica sempre no mesmo lugar', () => {
    expect(new Set(talks.map(({ choices, answer }) => choices.indexOf(answer))).size).toBe(2);
  });

  it('cada barco tem um lado só dele, livre, e de um não se alcança outro', () => {
    expect(new Set(Object.values(BOAT_POINTS))).toEqual(new Set(Object.keys(BOAT_OFFSETS)));
    const walls = readRects(objectsOf('colisao'));
    sides.forEach((side, index) => {
      const feet = feetBodyAt(side);
      const blocks = walls.filter(
        ({ x, y, width, height }) =>
          feet.x < x + width && feet.x + feet.width > x && feet.y < y + height && feet.y + feet.height > y,
      );
      expect(blocks).toEqual([]);
      for (const other of sides.slice(index + 1)) {
        expect(distance(side, other)).toBeGreaterThan(2 * BOAT_DISTANCE);
      }
    });
  });
});
