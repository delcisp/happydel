/** Volumes de 0 a 1; frequências em hertz; distâncias em pixels do mapa. */

/** Um som ouvido em um lugar. A frequência é a do filtro: baixa, ele chega abafado. */
export interface SoundLevel {
  readonly volume: number;
  readonly cutoff: number;
}

/** Filtro aberto: passa tudo o que se ouve. */
export const OPEN_CUTOFF = 18000;

/** Quanto o volume e o filtro levam para chegar perto do valor novo. */
export const SOUND_EASE_MS = 350;

/** Como a cena muda o que se ouve: `volume` multiplica e `cutoff` é o máximo do filtro. */
export const LISTENING_PLACES = {
  largo: { volume: 1, cutoff: OPEN_CUTOFF },
  /** Dentro do carro, com os vidros fechados. */
  carro: { volume: 0.4, cutoff: 600 },
  /** A Del olha a praça pela janela: som leve de música, risadas e conversas. */
  janela: { volume: 2, cutoff: 2500 },
} as const satisfies Readonly<Record<string, SoundLevel>>;

export type ListeningPlace = keyof typeof LISTENING_PLACES;

/** Quanto o aviso de som ligado fica na tela; o de desligado fica enquanto valer. */
export const SOUND_ICON_MS = 1200;
