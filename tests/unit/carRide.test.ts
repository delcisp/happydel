import { describe, expect, it } from 'vitest';
import { PICKUP_DISTANCE } from '../../src/config/ending';
import {
  CAR_ARRIVAL_DISTANCE,
  CAR_ARRIVAL_MS,
  CAR_DEPARTURE_ACCELERATION,
  DISSOLVE_MS,
  RIDE_BRAKING_START_MS,
  RIDE_LEAN,
  RIDE_LIGHTS,
  RIDE_MS,
  RIDE_SPEED,
  RIDE_STOP_MS,
} from '../../src/config/opening';
import {
  arrivalDistance,
  departureDistance,
  PICKUP_MS,
  pickupDistance,
  rideDistance,
  rideSway,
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
  it('começa na distância inicial, só diminui e não passa da parada', () => {
    expect(arrivalDistance(0)).toBe(CAR_ARRIVAL_DISTANCE);
    expect(Math.max(...steps(arrivalDistance, 6000))).toBeLessThanOrEqual(0);
    expect(arrivalDistance(60_000)).toBe(0);
  });

  it('o carro ainda está andando quando a cena do mapa termina de sumir', () => {
    expect(arrivalDistance(CAR_ARRIVAL_MS + DISSOLVE_MS)).toBeGreaterThan(0);
  });
});

describe('pickupDistance', () => {
  it('vem de longe, freia sem salto e para na frente dela', () => {
    expect(pickupDistance(0)).toBe(PICKUP_DISTANCE);
    expect(pickupDistance(PICKUP_MS)).toBe(0);
    expect(pickupDistance(PICKUP_MS + 5000)).toBe(0);
    const moves = steps((ms) => -pickupDistance(ms), PICKUP_MS);
    moves.forEach((move, i) => {
      expect(move).toBeGreaterThanOrEqual(0);
      expect(move).toBeLessThanOrEqual((moves[i - 1] ?? move) + 1e-9);
      expect(Math.abs(move - (moves[i - 1] ?? move))).toBeLessThan(0.05);
    });
    expect(moves.at(-1)).toBeLessThan(0.01);
  });
});

describe('rideDistance', () => {
  it('nunca recua, nunca acelera e não salta, nem na troca para a freada', () => {
    const cruiseStep = (RIDE_SPEED * STEP_MS) / 1000;
    const moves = steps(rideDistance, RIDE_STOP_MS + 500);
    moves.forEach((move, i) => {
      expect(move).toBeGreaterThanOrEqual(0);
      expect(move).toBeLessThanOrEqual(cruiseStep + 1e-9);
      expect(Math.abs(move - (moves[i - 1] ?? move))).toBeLessThan(cruiseStep * 0.05);
    });
  });

  it('para e fica parado, mesmo muito depois', () => {
    expect(rideDistance(RIDE_STOP_MS - 100)).toBeLessThan(rideDistance(RIDE_STOP_MS));
    expect(rideDistance(Infinity)).toBe(rideDistance(RIDE_STOP_MS));
  });
});

describe('rideSway', () => {
  it('só balança depois que a freada começa, sem salto', () => {
    expect(rideSway(RIDE_BRAKING_START_MS)).toBeCloseTo(0);
    for (const change of steps(rideSway, RIDE_MS)) {
      expect(Math.abs(change)).toBeLessThan(RIDE_LEAN * 0.1);
    }
  });

  it('volta um pouco para trás ao parar e assenta antes da pergunta', () => {
    const after = Array.from({ length: 120 }, (_, i) => rideSway(RIDE_STOP_MS + i * STEP_MS));
    expect(Math.max(...after)).toBeGreaterThan(0.5);
    expect(Math.abs(rideSway(RIDE_MS))).toBeLessThan(0.5);
  });
});

describe('RIDE_LIGHTS', () => {
  it('são duas ou três luzes, em intervalos desiguais, com o carro andando', () => {
    const gaps = RIDE_LIGHTS.slice(1).map(({ startMs }, i) => startMs - (RIDE_LIGHTS[i]?.startMs ?? 0));
    expect([2, 3]).toContain(RIDE_LIGHTS.length);
    expect(new Set(gaps).size).toBe(gaps.length);
    for (const { startMs, durationMs } of RIDE_LIGHTS) {
      expect(startMs + durationMs).toBeLessThanOrEqual(RIDE_STOP_MS);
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
