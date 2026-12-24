import {
  CAR_ARRIVAL_DISTANCE,
  CAR_BRAKING_DISTANCE,
  CAR_CRUISE_SPEED,
  CAR_DEPARTURE_ACCELERATION,
} from '../config/opening';

/** Momento em que o carro começa a frear e momento em que ele para, desde o começo da cena. */
export const BRAKING_START_MS =
  ((CAR_ARRIVAL_DISTANCE - CAR_BRAKING_DISTANCE) / CAR_CRUISE_SPEED) * 1000;
export const ARRIVAL_MS = BRAKING_START_MS + ((2 * CAR_BRAKING_DISTANCE) / CAR_CRUISE_SPEED) * 1000;

/** Quanto falta para o carro chegar à parada: velocidade constante e depois freada por igual. */
export function arrivalDistance(elapsedMs: number): number {
  if (elapsedMs <= BRAKING_START_MS) {
    return CAR_ARRIVAL_DISTANCE - (CAR_CRUISE_SPEED * elapsedMs) / 1000;
  }
  const left = Math.max(0, (ARRIVAL_MS - elapsedMs) / (ARRIVAL_MS - BRAKING_START_MS));
  return CAR_BRAKING_DISTANCE * left * left;
}

/** Quanto o carro já andou desde que partiu. */
export function departureDistance(elapsedMs: number): number {
  const seconds = elapsedMs / 1000;
  return (CAR_DEPARTURE_ACCELERATION * seconds * seconds) / 2;
}
