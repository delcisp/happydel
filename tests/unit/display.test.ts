import { describe, expect, it } from 'vitest';
import { computeZoom, GAME_HEIGHT, GAME_WIDTH } from '../../src/config/display';

const SIZES = [
  [480, 270],
  [800, 600],
  [1280, 720],
  [1366, 768],
  [1536, 730],
  [1920, 1080],
  [2560, 1440],
  [3840, 2160],
  [600, 1200],
] as const;
const PIXEL_RATIOS = [1, 1.1, 1.25, 1.5, 1.75, 2, 3];

const cases = SIZES.flatMap(([width, height]) =>
  PIXEL_RATIOS.map((ratio) => ({ width, height, ratio })),
);

describe('computeZoom', () => {
  it.each(cases)('$width x $height em $ratio: inteiro, cabe e é o maior', (testCase) => {
    const { width, height, ratio } = testCase;
    const zoom = computeZoom(width, height, ratio);
    const physicalZoom = zoom * ratio;

    expect(physicalZoom).toBeCloseTo(Math.round(physicalZoom), 9);
    expect(physicalZoom).toBeGreaterThan(0.5);
    expect(GAME_WIDTH * zoom).toBeLessThanOrEqual(width + 1e-6);
    expect(GAME_HEIGHT * zoom).toBeLessThanOrEqual(height + 1e-6);

    const nextZoom = (Math.round(physicalZoom) + 1) / ratio;
    const nextFits = GAME_WIDTH * nextZoom <= width && GAME_HEIGHT * nextZoom <= height;
    expect(nextFits).toBe(false);
  });

  it.each([
    [320, 568],
    [479, 270],
    [240, 100],
  ])('%d x %d é menor que 1x: usa zoom fracionário e não passa da janela', (width, height) => {
    const zoom = computeZoom(width, height, 1);
    expect(zoom).toBeGreaterThan(0);
    expect(zoom).toBeLessThan(1);
    expect(GAME_WIDTH * zoom).toBeLessThanOrEqual(width + 1e-6);
    expect(GAME_HEIGHT * zoom).toBeLessThanOrEqual(height + 1e-6);
  });

  it('1097,14 px em 175% preenche 1920 px, apesar do arredondamento (BUG-01)', () => {
    expect(computeZoom(1097.142822, 617.142822, 1.75) * 1.75).toBeCloseTo(4, 3);
  });
});
