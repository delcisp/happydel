import { describe, expect, it } from 'vitest';
import { sweepFeet } from '../../src/systems/collision';

// Corpo de 12 x 8 com os pés em (100, 100): ocupa de 94 a 106 e de 92 a 100.
const FEET = { x: 100, y: 100 };
const BLOCK = { x: 110, y: 90, width: 16, height: 16 };

describe('sweepFeet', () => {
  it('sem nada no caminho chega ao destino', () => {
    expect(sweepFeet(FEET, { x: 120.5, y: 100 }, [])).toEqual({ x: 120.5, y: 100 });
    expect(sweepFeet(FEET, { x: 80, y: 100 }, [BLOCK])).toEqual({ x: 80, y: 100 });
  });

  it.each([
    ['direita', { x: 140, y: 100 }, { x: 110, y: 90, width: 1, height: 16 }, { x: 104, y: 100 }],
    ['esquerda', { x: 60, y: 100 }, { x: 88, y: 90, width: 1, height: 16 }, { x: 95, y: 100 }],
    ['baixo', { x: 100, y: 140 }, { x: 90, y: 105, width: 20, height: 1 }, { x: 100, y: 105 }],
    ['cima', { x: 100, y: 60 }, { x: 90, y: 85, width: 20, height: 1 }, { x: 100, y: 94 }],
  ] as const)('para a %s, para encostada mesmo que o destino fique além', (_, to, wall, stop) => {
    expect(sweepFeet(FEET, to, [wall])).toEqual(stop);
    // Encostada, não avança nem recua.
    expect(sweepFeet(stop, { x: to.x, y: to.y }, [wall])).toEqual(stop);
  });

  it('para no obstáculo mais próximo, em qualquer ordem', () => {
    const near = BLOCK;
    const far = { ...BLOCK, x: 118 };
    for (const obstacles of [
      [near, far],
      [far, near],
    ]) {
      expect(sweepFeet(FEET, { x: 140, y: 100 }, obstacles).x).toBe(104);
    }
  });

  it('passa rente ao canto e esbarra por um pixel', () => {
    const passing = { x: 110, y: 100, width: 16, height: 16 };
    expect(sweepFeet(FEET, { x: 140, y: 100 }, [passing]).x).toBe(140);
    expect(sweepFeet(FEET, { x: 140, y: 100 }, [{ ...passing, y: 99 }]).x).toBe(104);
    const above = { x: 106, y: 60, width: 16, height: 16 };
    expect(sweepFeet(FEET, { x: 100, y: 50 }, [above]).y).toBe(50);
    expect(sweepFeet(FEET, { x: 100, y: 50 }, [{ ...above, x: 105 }]).y).toBe(84);
  });

  it('desliza ao longo da parede em que está encostada', () => {
    const wall = { x: 106, y: 0, width: 16, height: 200 };
    expect(sweepFeet(FEET, { x: 100, y: 120 }, [wall])).toEqual({ x: 100, y: 120 });
  });

  it('dentro de um obstáculo, consegue sair', () => {
    const around = { x: 90, y: 80, width: 40, height: 40 };
    expect(sweepFeet(FEET, { x: 120, y: 100 }, [around]).x).toBe(120);
  });
});
