import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LARGO_MAP } from '../../src/config/assets';
import { DANCE_FRAME_MS } from '../../src/config/extras';
import { BAND, bandFrame } from '../../src/systems/band';
import { findPoint, readBase, readPoints, type MapObject } from '../../src/systems/mapObjects';

interface MapFile {
  readonly layers: readonly { readonly name: string; readonly objects?: readonly MapObject[] }[];
}

const map = JSON.parse(
  readFileSync(new URL(`../../public/${LARGO_MAP.path}`, import.meta.url), 'utf8'),
) as MapFile;
const points = readPoints(
  map.layers.find(({ name }) => name === LARGO_MAP.objectLayers.points)?.objects ?? [],
);

describe('banda do palco', () => {
  it('tem os quatro integrantes definidos pela Delciane', () => {
    expect(BAND).toEqual(['vocalista', 'baterista', 'guitarra', 'baixo']);
  });

  it('cada um usa só a própria linha e o compasso fecha com dois passos da dança', () => {
    BAND.forEach((_, row) => {
      const frames = [0, 1, 2, 3].map((beat) => bandFrame(row, (beat * DANCE_FRAME_MS) / 2));
      expect(frames).toEqual([0, 1, 2, 3].map((column) => row * 4 + column));
      expect(bandFrame(row, DANCE_FRAME_MS * 2)).toBe(row * 4);
    });
  });

  it('os quatro têm lugar em cima do palco, com a bateria no fundo', () => {
    const feet = BAND.map((name) => findPoint(points, `banda_${name}`));
    const props = map.layers.find(({ name }) => name === LARGO_MAP.objectLayers.props)?.objects ?? [];
    const stage = props.find(({ name }) => name.startsWith('palco'));
    if (!stage) {
      throw new Error('O mapa não tem o palco.');
    }
    const { x = 0, y = 0, width = 0, height = 0 } = stage;
    for (const at of feet) {
      expect(at.x > x && at.x < x + width && at.y > y && at.y < y + height).toBe(true);
    }
    expect(findPoint(points, 'palco_ordem').y, 'a banda fica logo à frente do palco').toBe(readBase(stage));
    expect(Math.min(...feet.map((at) => at.y))).toBe(findPoint(points, 'banda_baterista').y);
  });
});
