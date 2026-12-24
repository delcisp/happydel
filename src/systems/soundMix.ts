import { LISTENING_PLACES, SOUND_EASE_MS, type ListeningPlace, type SoundLevel } from '../config/sound';
import type { Point } from './collision';

interface SoundFile {
  readonly key: string;
  readonly path: string;
  /** Duração exata da volta, em segundos. */
  readonly loopSeconds: number;
}

interface DistantLevel extends SoundLevel {
  readonly distance: number;
}

/** Ouvido igual em todo o Largo. */
export interface AmbientSound extends SoundFile {
  readonly level: SoundLevel;
}

/** Vem de um ponto do mapa e muda com a distância. */
export interface PlacedSound extends SoundFile {
  readonly point: string;
  readonly near: DistantLevel;
  readonly far: DistantLevel;
}

export type SoundData = AmbientSound | PlacedSound;

/** De onde se ouve. */
export interface Listener extends Point {
  readonly place: ListeningPlace;
}

/** O nível de um som para quem ouve. `source` é o ponto do mapa de onde ele vem. */
export function soundLevel(sound: SoundData, source: Point | null, listener: Listener): SoundLevel {
  const place = LISTENING_PLACES[listener.place];
  const { volume, cutoff } = 'level' in sound ? sound.level : distantLevel(sound, source, listener);
  return { volume: volume * place.volume, cutoff: Math.min(cutoff, place.cutoff) };
}

function distantLevel({ near, far }: PlacedSound, source: Point | null, listener: Point): SoundLevel {
  if (!source) {
    throw new Error('Um som do mapa está sem o ponto de onde vem.');
  }
  const distance = Math.hypot(source.x - listener.x, source.y - listener.y);
  const share = (far.distance - distance) / (far.distance - near.distance);
  const closeness = Math.min(Math.max(share, 0), 1);
  return {
    // Ao quadrado: cresce devagar de longe e depressa na chegada, como o ouvido espera.
    volume: far.volume + (near.volume - far.volume) * closeness ** 2,
    // O ouvido percebe frequência em proporção, não em diferença.
    cutoff: far.cutoff * (near.cutoff / far.cutoff) ** closeness,
  };
}

/** Aproxima o que se ouve do nível pedido, sem degrau. */
export function easeLevel(from: SoundLevel, to: SoundLevel, elapsedMs: number): SoundLevel {
  const share = 1 - Math.exp(-elapsedMs / SOUND_EASE_MS);
  return {
    volume: from.volume + (to.volume - from.volume) * share,
    cutoff: from.cutoff * (to.cutoff / from.cutoff) ** share,
  };
}
