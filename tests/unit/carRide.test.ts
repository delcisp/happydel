import { describe, expect, it } from 'vitest';
import {
  CAR_ARRIVAL_DISTANCE,
  CAR_BRAKING_DISTANCE,
  CAR_CRUISE_SPEED,
  CAR_DEPARTURE_ACCELERATION,
} from '../../src/config/opening';
import {
  ARRIVAL_MS,
  arrivalDistance,
  BRAKING_START_MS,
  departureDistance,
} from '../../src/systems/carRide';

const STEP_MS = 5;

/** Quanto o valor muda em cada passo de tempo, de 0 a `endMs`. */
function steps(distance: (ms: number) => number, endMs: number): number[] {
  return Array.from(
    { length: Math.ceil(endMs / STEP_MS) },
    (_, i) => distance((i + 1) * STEP_MS) - distance(i * STEP_MS),
  );
}

describe('arrivalDistance', () => {
  it('começa na distância inicial e chega à freada na velocidade de cruzeiro', () => {
    expect(arrivalDistance(0)).toBe(CAR_ARRIVAL_DISTANCE);
    expect(arrivalDistance(1000)).toBeCloseTo(CAR_ARRIVAL_DISTANCE - CAR_CRUISE_SPEED);
    expect(arrivalDistance(BRAKING_START_MS)).toBeCloseTo(CAR_BRAKING_DISTANCE);
    expect(BRAKING_START_MS).toBeGreaterThan(0);
  });

  it('nunca recua, nunca acelera e não salta, nem na troca para a freada', () => {
    const cruiseStep = (CAR_CRUISE_SPEED * STEP_MS) / 1000;
    const moves = steps(arrivalDistance, ARRIVAL_MS + 500).map((change) => -change);
    moves.forEach((move, i) => {
      expect(move).toBeGreaterThanOrEqual(0);
      expect(move).toBeLessThanOrEqual(cruiseStep + 1e-9);
      // A velocidade muda aos poucos: 5% da de cruzeiro em 5 ms seria um tranco.
      expect(Math.abs(move - (moves[i - 1] ?? move))).toBeLessThan(cruiseStep * 0.05);
    });
  });

  it('para exatamente no ponto e fica lá', () => {
    expect(arrivalDistance(ARRIVAL_MS - 100)).toBeGreaterThan(0);
    for (const late of [0, 1, 250, 60_000]) {
      expect(arrivalDistance(ARRIVAL_MS + late)).toBe(0);
    }
  });
});

describe('departureDistance', () => {
  it('parte do zero, parado, e só ganha velocidade', () => {
    expect(departureDistance(0)).toBe(0);
    const moves = steps(departureDistance, 2000);
    expect(moves[0]).toBeLessThan(0.01);
    moves.forEach((move, i) => {
      expect(move).toBeGreaterThan(moves[i - 1] ?? 0);
    });
    expect(departureDistance(2000)).toBeCloseTo(CAR_DEPARTURE_ACCELERATION * 2);
  });
});
