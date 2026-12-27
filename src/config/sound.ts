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

/** Como a cena muda o que se ouve: `volume` multiplica, `ambient` multiplica só a praça e `cutoff` é o máximo do filtro. */
export const LISTENING_PLACES = {
  largo: { volume: 1, ambient: 1, cutoff: OPEN_CUTOFF },
  /** Dentro do carro, com os vidros fechados. */
  carro: { volume: 0.4, ambient: 1, cutoff: 600 },
  /** A Del olha a praça pela janela: som leve de música, risadas e conversas. */
  janela: { volume: 2, ambient: 1.8, cutoff: 2500 },
} as const satisfies Readonly<Record<string, SoundLevel & { readonly ambient: number }>>;

export type ListeningPlace = keyof typeof LISTENING_PLACES;

/** Som com direção: a esta distância para o lado, em pixels, ele chega ao desvio máximo (1 seria um ouvido só). */
export const PAN_DISTANCE = 900;
export const PAN_MAX = 0.6;

/** A tecla M leva o som ao valor novo em cerca de três vezes este tempo, em segundos. */
export const MUTE_EASE_S = 0.01;

/** Segura só os picos acima do limiar, em decibéis: junto ao palco a mistura quase não tem folga. */
export const LIMITER = { threshold: -3, knee: 0, ratio: 20, attack: 0.001, release: 0.1 } as const;

/** O som de dentro do carro começa este tempo antes da passagem para dentro. */
export const CAR_INSIDE_LEAD_MS = 100;

/** Passos da Del: o volume, quanto ele varia de um para outro, em decibéis, e o intervalo mínimo. */
export const FOOTSTEP_VOLUME = 0.64;
export const FOOTSTEP_VARIATION_DB = { min: -2, max: 1 } as const;
export const FOOTSTEP_GAP_MS = 200;

/** Quanto o aviso de som ligado fica na tela; o de desligado fica enquanto valer. */
export const SOUND_ICON_MS = 1200;
