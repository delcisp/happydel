import { PICKUP_BRAKING_MS, PICKUP_DISTANCE } from '../config/ending';
import {
  CAR_ARRIVAL_DISTANCE,
  CAR_CRUISE_SPEED,
  CAR_DEPARTURE_ACCELERATION,
  RIDE_BRAKING_START_MS,
  RIDE_LEAN,
  RIDE_SPEED,
  RIDE_STOP_MS,
} from '../config/opening';

/** Tempo para o corpo do carro ir à frente quando a freada começa. */
const LEAN_MS = 350;
/** Balanço depois de parar: quanto demora para sumir e o ritmo dele. */
const SWAY_FADE_MS = 170;
const SWAY_RHYTHM_MS = 85;

/** No mapa: quanto falta para o carro chegar à parada, sempre na mesma velocidade. */
export function arrivalDistance(elapsedMs: number): number {
  return Math.max(0, CAR_ARRIVAL_DISTANCE - (CAR_CRUISE_SPEED * elapsedMs) / 1000);
}

const PICKUP_BRAKING_DISTANCE = (CAR_CRUISE_SPEED * PICKUP_BRAKING_MS) / 2000;
const PICKUP_CRUISE_MS =
  ((PICKUP_DISTANCE - PICKUP_BRAKING_DISTANCE) * 1000) / CAR_CRUISE_SPEED;
/** Quanto o carro do final leva para chegar e parar. */
export const PICKUP_MS = PICKUP_CRUISE_MS + PICKUP_BRAKING_MS;

/** No final: quanto falta para o carro chegar à parada. Velocidade constante e depois freada por igual. */
export function pickupDistance(elapsedMs: number): number {
  if (elapsedMs <= PICKUP_CRUISE_MS) {
    return PICKUP_DISTANCE - (CAR_CRUISE_SPEED * elapsedMs) / 1000;
  }
  const left = Math.max(PICKUP_MS - elapsedMs, 0) / PICKUP_BRAKING_MS;
  return PICKUP_BRAKING_DISTANCE * left * left;
}

/** Quanto o carro já andou desde que partiu. */
export function departureDistance(elapsedMs: number): number {
  const seconds = elapsedMs / 1000;
  return (CAR_DEPARTURE_ACCELERATION * seconds * seconds) / 2;
}

/** Dentro do carro: quanto a paisagem já correu. Velocidade constante e depois freada por igual. */
export function rideDistance(elapsedMs: number): number {
  const cruiseMs = Math.min(elapsedMs, RIDE_BRAKING_START_MS);
  const brakingMs = RIDE_STOP_MS - RIDE_BRAKING_START_MS;
  const braked = Math.min(Math.max(elapsedMs - RIDE_BRAKING_START_MS, 0), brakingMs);
  return (RIDE_SPEED * (cruiseMs + braked - (braked * braked) / (2 * brakingMs))) / 1000;
}

/** Deslocamento do corpo do carro: vai à frente (negativo) na freada e balança ao parar. */
export function rideSway(elapsedMs: number): number {
  if (elapsedMs < RIDE_STOP_MS) {
    const share = Math.min(Math.max((elapsedMs - RIDE_BRAKING_START_MS) / LEAN_MS, 0), 1);
    return -RIDE_LEAN * share * share * (3 - 2 * share);
  }
  const stoppedMs = elapsedMs - RIDE_STOP_MS;
  return -RIDE_LEAN * Math.exp(-stoppedMs / SWAY_FADE_MS) * Math.cos(stoppedMs / SWAY_RHYTHM_MS);
}
