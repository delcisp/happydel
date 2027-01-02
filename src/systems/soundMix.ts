import {
  LISTENING_PLACES,
  PAN_DISTANCE,
  PAN_MAX,
  SOUND_EASE_MS,
  type ListeningPlace,
  type SoundLevel,
} from '../config/sound';
import type { Point, Rect } from './collision';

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
  /** Área em que ele se ouve ao fundo, mesmo longe do ponto. */
  readonly background?: SoundArea & SoundLevel;
  /** Área em que ele cede lugar a outro som: o volume é multiplicado por `volume`. */
  readonly hushed?: SoundArea & Pick<SoundLevel, 'volume'>;
  /** O mesmo que `background`, só enquanto alguém chama a atenção para o show. */
  readonly featured?: SoundArea & SoundLevel;
  /** Quantas vezes mais alto com a praça cheia, até a Del falar com o público. */
  readonly crowded?: number;
  /** O mesmo que `hushed`, só enquanto alguém chama a atenção para o show. */
  readonly yielding?: SoundArea & Pick<SoundLevel, 'volume'>;
}

/** Vale inteira dentro do retângulo e some aos poucos em `fade` pixels em volta. */
export interface SoundArea {
  readonly rect: Rect;
  readonly fade: number;
}

export type SoundData = AmbientSound | PlacedSound;

/** De onde se ouve. */
export interface Listener extends Point {
  readonly place: ListeningPlace;
  /** Alguém acabou de mandar ouvir o show. */
  readonly isShowCalled?: boolean;
  /** A praça acabou de encher. */
  readonly isCrowded?: boolean;
}

/** O que chega a quem ouve. */
export interface HeardLevel extends SoundLevel {
  /** De que lado vem: -1 é a esquerda, 0 o centro e 1 a direita. */
  readonly pan: number;
}

/** O nível de um som para quem ouve. `source` é o ponto do mapa de onde ele vem. */
export function soundLevel(sound: SoundData, source: Point | null, listener: Listener): HeardLevel {
  const place = LISTENING_PLACES[listener.place];
  const { volume, cutoff } = 'level' in sound ? sound.level : placedLevel(sound, source, listener);
  return {
    volume: volume * place.volume * ('level' in sound ? place.ambient : 1),
    cutoff: Math.min(cutoff, place.cutoff),
    pan: source && listener.place === 'largo' ? soundPan(source, listener) : 0,
  };
}

function soundPan(source: Point, listener: Point): number {
  const side = (source.x - listener.x) / PAN_DISTANCE;
  return Math.min(Math.max(side, -1), 1) * PAN_MAX;
}

function placedLevel(sound: PlacedSound, source: Point | null, listener: Listener): SoundLevel {
  const { background, hushed, featured, yielding } = sound;
  let { volume, cutoff } = distantLevel(sound, source, listener);
  if (background) {
    volume = Math.max(volume, background.volume * areaShare(background, listener));
    cutoff = Math.max(cutoff, background.cutoff);
  }
  if (hushed) {
    volume *= 1 - (1 - hushed.volume) * areaShare(hushed, listener);
  }
  if (listener.isShowCalled && featured) {
    // Aos poucos com a distância: ao sair da área, já está no nível de sempre.
    const share = areaShare(featured, listener);
    volume += Math.max(featured.volume - volume, 0) * share;
    cutoff *= (Math.max(featured.cutoff, cutoff) / cutoff) ** share;
  }
  if (listener.isShowCalled && yielding) {
    volume *= 1 - (1 - yielding.volume) * areaShare(yielding, listener);
  }
  if (listener.isCrowded) {
    volume *= sound.crowded ?? 1;
  }
  return { volume, cutoff };
}

/** Se quem ouve está na área ou na passagem em volta dela. */
export function isWithinReach(area: SoundArea, listener: Point): boolean {
  return areaShare(area, listener) > 0;
}

/** 1 dentro da área e 0 longe dela. */
function areaShare({ rect, fade }: SoundArea, { x, y }: Point): number {
  const outsideX = Math.max(rect.x - x, 0, x - rect.x - rect.width);
  const outsideY = Math.max(rect.y - y, 0, y - rect.y - rect.height);
  return Math.max(1 - Math.hypot(outsideX, outsideY) / fade, 0);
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
export function easeLevel(from: HeardLevel, to: HeardLevel, elapsedMs: number): HeardLevel {
  const share = 1 - Math.exp(-elapsedMs / SOUND_EASE_MS);
  return {
    volume: from.volume + (to.volume - from.volume) * share,
    cutoff: from.cutoff * (to.cutoff / from.cutoff) ** share,
    pan: from.pan + (to.pan - from.pan) * share,
  };
}
