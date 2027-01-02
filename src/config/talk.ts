/** Distância entre os pés para conversar, em pixels. Alcança as vendedoras através do balcão. */
export const TALK_DISTANCE = 56;

/** Alcance de quem está para onde ela olha: sem isto, a tecla E iria para alguém ao lado, mais perto. */
export const TALK_DISTANCE_AHEAD = 76;

/** Distância até o amigo mais próximo que faz a mesa toda dizer "Oi!". */
export const GREET_DISTANCE = 80;

/** Quanto a Del precisa se afastar além disso para o "Oi!" valer de novo. */
export const GREET_EXIT_MARGIN = 48;

export const GREET_MS = 2000;

/** Uma fala que chega sozinha ignora o aperto que vinha de antes. */
export const LINE_GUARD_MS = 450;

/** Atraso da respiração de cada NPC em relação ao anterior, para não respirarem juntos. */
export const NPC_IDLE_OFFSET_MS = 350;
