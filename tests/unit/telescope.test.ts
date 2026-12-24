import { describe, expect, it } from 'vitest';
import { TELESCOPE_DISTANCE, VIEW_GLOW } from '../../src/config/telescope';
import { glowAlpha, irisHalfWidth, irisRadius, isTelescopeNearest } from '../../src/systems/telescope';

const feet = { x: 100, y: 100 };
const telescope = { x: 100 + TELESCOPE_DISTANCE, y: 100 };
const talk = { name: 'aaa', line: 'bbb', choices: [] };

describe('telescópio', () => {
  it('vale até a distância da tecla E', () => {
    expect(isTelescopeNearest(feet, telescope, [])).toBe(true);
    expect(isTelescopeNearest(feet, { x: telescope.x + 1, y: 100 }, [])).toBe(false);
  });

  it('perde para um NPC com fala mais perto, e só para ele', () => {
    const at = (x: number, hasTalk = true) => ({ id: 'aaa', x, y: 100, talk: hasTalk ? talk : null });
    expect(isTelescopeNearest(feet, telescope, [at(110)])).toBe(false);
    expect(isTelescopeNearest(feet, telescope, [at(110, false)])).toBe(true);
    expect(isTelescopeNearest(feet, telescope, [at(telescope.x + 4)])).toBe(true);
  });

  it('o círculo começa fechado e, no fim, cobre os cantos da tela', () => {
    expect(irisRadius(0)).toBe(0);
    expect(irisHalfWidth(irisRadius(0), 135)).toBe(0);
    for (const row of [0, 135, 269]) {
      expect(irisHalfWidth(irisRadius(1), row)).toBeGreaterThanOrEqual(240);
    }
    expect(irisHalfWidth(50, 0)).toBe(0);
    expect(irisHalfWidth(50, 135)).toBe(50);
  });

  it('o brilho varia devagar entre os dois limites', () => {
    const alphas = Array.from({ length: 100 }, (_, i) => glowAlpha((i * VIEW_GLOW.periodMs) / 100));
    expect(Math.min(...alphas)).toBeCloseTo(VIEW_GLOW.min, 2);
    expect(Math.max(...alphas)).toBeCloseTo(VIEW_GLOW.max, 2);
    const steps = alphas.slice(1).map((alpha, i) => Math.abs(alpha - (alphas[i] ?? 0)));
    expect(Math.max(...steps)).toBeLessThan(0.03);
  });
});
