import { describe, expect, it } from 'vitest';
import { lightAt, type LightMap } from '../../src/systems/light';

// 2 x 2 pontos de 8 px: centros em 4 e 12.
const LIGHT: LightMap = {
  width: 2,
  height: 2,
  cellSize: 8,
  data: [
    ...[0, 100, 200, 255],
    ...[80, 100, 0, 255],
    ...[40, 200, 200, 255],
    ...[120, 200, 0, 255],
  ],
};
const channels = (x: number, y: number): number[] => {
  const color = lightAt(LIGHT, x, y);
  return [color >> 16, (color >> 8) & 255, color & 255];
};

describe('lightAt', () => {
  it('no centro de cada ponto devolve a cor dele, em 0xrrggbb', () => {
    expect(lightAt(LIGHT, 4, 4)).toBe(0x0064c8);
    expect(lightAt(LIGHT, 12, 4)).toBe(0x506400);
    expect(lightAt(LIGHT, 4, 12)).toBe(0x28c8c8);
    expect(lightAt(LIGHT, 12, 12)).toBe(0x78c800);
  });

  it('entre os centros mistura na proporção da distância, nos dois eixos', () => {
    expect(channels(8, 4)).toEqual([40, 100, 100]);
    expect(channels(6, 4)).toEqual([20, 100, 150]);
    expect(channels(4, 6)).toEqual([10, 125, 200]);
    expect(channels(8, 8)).toEqual([60, 150, 100]);
  });

  it('na beirada e fora do mapa vale o ponto mais próximo', () => {
    expect(lightAt(LIGHT, 0, 0)).toBe(0x0064c8);
    expect(lightAt(LIGHT, -50, 500)).toBe(0x28c8c8);
    expect(lightAt(LIGHT, 500, 500)).toBe(0x78c800);
  });
});
