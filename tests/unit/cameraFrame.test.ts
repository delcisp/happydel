import { describe, expect, it } from 'vitest';
import { VISTA_EXIT_MARGIN, VISTA_TRANSITION_MS } from '../../src/config/camera';
import { GAME_HEIGHT, GAME_WIDTH } from '../../src/config/display';
import {
  blendFrames,
  closeVistaZoom,
  followFrame,
  isVistaActive,
  stepVista,
  vistaFrame,
  vistaZoom,
} from '../../src/systems/cameraFrame';
import type { Rect } from '../../src/systems/collision';

const MAP = { width: 2464, height: 2464 };
const SUBJECT = { x: 1264, y: 368, width: 384, height: 336 };
const ZONE = { x: 1168, y: 672, width: 576, height: 288 };
const SCALES = [1, 2, 3, 4, 5, 6, 7, 8];

const figureAt = (x: number, y: number): Rect => ({ x: x - 14, y: y - 46, width: 28, height: 46 });
const vistaAt = (figure: Rect, scale: number, map = MAP): Rect =>
  vistaFrame(SUBJECT, figure, map, vistaZoom(scale), {
    width: GAME_WIDTH * scale,
    height: GAME_HEIGHT * scale,
  });
const contains = (outer: Rect, inner: Rect): boolean =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height;

describe('vistaZoom', () => {
  it('é inteiro a partir de 2x e mostra mais mapa que a câmera normal', () => {
    expect(SCALES.map(vistaZoom)).toEqual([0.5, 1, 2, 2, 3, 3, 4, 4]);
  });
});

describe('closeVistaZoom', () => {
  it('mostra mais que a câmera normal e nunca mais mapa que a outra vista', () => {
    expect(SCALES.map(closeVistaZoom)).toEqual([0.75, 1.5, 2.25, 3, 3.75, 4.5, 5.25, 6]);
    for (const scale of SCALES) {
      expect(closeVistaZoom(scale)).toBeLessThan(scale);
      expect(closeVistaZoom(scale)).toBeGreaterThanOrEqual(vistaZoom(scale));
    }
  });
});

describe('isVistaActive', () => {
  it('entra na borda da zona e só sai depois da folga', () => {
    const at = (y: number, wasActive: boolean): boolean =>
      isVistaActive(wasActive, { x: 1400, y }, ZONE);
    const bottom = ZONE.y + ZONE.height;
    expect(at(bottom + 1, false)).toBe(false);
    expect(at(bottom, false)).toBe(true);
    expect(at(bottom + VISTA_EXIT_MARGIN, true)).toBe(true);
    expect(at(bottom + VISTA_EXIT_MARGIN + 1, true)).toBe(false);
  });

  it('a folga vale também para os lados', () => {
    const at = (x: number, wasActive: boolean): boolean =>
      isVistaActive(wasActive, { x, y: 800 }, ZONE);
    expect(at(ZONE.x - 1, false)).toBe(false);
    expect(at(ZONE.x - VISTA_EXIT_MARGIN, true)).toBe(true);
    expect(at(ZONE.x + ZONE.width + VISTA_EXIT_MARGIN + 1, true)).toBe(false);
  });
});

describe('stepVista', () => {
  it('vai e volta no tempo previsto, com qualquer taxa de quadros', () => {
    for (const elapsed of [8, 16, 100]) {
      let progress = 0;
      let time = 0;
      while (progress < 1) {
        progress = stepVista(progress, true, elapsed);
        time += elapsed;
      }
      expect(progress).toBe(1);
      expect(time).toBeGreaterThanOrEqual(VISTA_TRANSITION_MS);
      expect(time).toBeLessThanOrEqual(VISTA_TRANSITION_MS + 2 * elapsed);
    }
    expect(stepVista(0.01, false, 100)).toBe(0);
  });

  it('um travamento não pula a passagem inteira', () => {
    expect(stepVista(0, true, 5000)).toBeLessThan(0.5);
  });
});

describe('followFrame', () => {
  it('centraliza a figura e para nas bordas do mapa', () => {
    const frame = followFrame(figureAt(1000, 1000), MAP);
    expect(frame).toEqual({ x: 760, y: 842, width: 480, height: 270 });
    expect(followFrame(figureAt(14, 48), MAP)).toMatchObject({ x: 0, y: 0 });
    expect(followFrame(figureAt(2450, 2462), MAP)).toMatchObject({ x: 1984, y: 2194 });
  });
});

describe('vistaFrame', () => {
  it.each(SCALES)('em %dx, mostra o quadro inteiro e a Del ao pé dele', (scale) => {
    for (const x of [ZONE.x, 1456, ZONE.x + ZONE.width]) {
      const figure = figureAt(x, 740);
      const frame = vistaAt(figure, scale);
      expect(contains(frame, SUBJECT)).toBe(true);
      expect(contains(frame, figure)).toBe(true);
    }
  });

  it.each(SCALES)('em %dx, a Del aparece em toda a zona, dentro do mapa', (scale) => {
    const mapRect = { x: 0, y: 0, ...MAP };
    const margin = VISTA_EXIT_MARGIN;
    for (let x = ZONE.x - margin; x <= ZONE.x + ZONE.width + margin; x += 7) {
      for (let y = ZONE.y; y <= ZONE.y + ZONE.height + margin; y += 7) {
        const figure = figureAt(x, y);
        const frame = vistaAt(figure, scale);
        expect(contains(frame, figure)).toBe(true);
        expect(contains(mapRect, frame)).toBe(true);
        // Canto sempre em pixel inteiro do canvas.
        expect(Number.isInteger(frame.x * vistaZoom(scale))).toBe(true);
        expect(Number.isInteger(frame.y * vistaZoom(scale))).toBe(true);
      }
    }
  });

  it('fica parada enquanto o quadro e a Del cabem juntos', () => {
    expect(vistaAt(figureAt(1400, 700), 3)).toEqual(vistaAt(figureAt(1500, 720), 3));
  });

  it('não passa da borda do mapa', () => {
    const small = { width: 1700, height: 720 };
    const frame = vistaAt(figureAt(1650, 718), 2, small);
    expect(frame).toMatchObject({ x: 740, y: 180 });
  });
});

describe('blendFrames', () => {
  const figure = figureAt(1300, 900);
  const from = followFrame(figure, MAP);
  const to = vistaAt(figure, 3);

  it('começa e termina exatamente nos dois quadros', () => {
    expect(blendFrames(from, to, 0)).toEqual(from);
    expect(blendFrames(from, to, 1)).toEqual(to);
  });

  it('mantém a proporção da tela e a Del visível em todo o caminho', () => {
    for (let progress = 0; progress <= 1; progress += 0.05) {
      const frame = blendFrames(from, to, progress);
      expect(frame.width / frame.height).toBeCloseTo(16 / 9, 9);
      expect(contains(frame, figure)).toBe(true);
    }
  });
});
