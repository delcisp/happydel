/** Tempo de cada um dos dois quadros da dança. */
export const DANCE_FRAME_MS = 450;

/** Arco do violinista: quatro quadros, em ritmo calmo. */
export const VIOLIN_FRAMES = 4;
export const VIOLIN_FRAME_MS = 400;

/**
 * Atraso de cada figurante em relação ao compasso, repetido em roda pela ordem no mapa.
 * Bem menor que `DANCE_FRAME_MS`: ninguém dança junto demais, mas todos seguem a mesma música.
 */
export const DANCE_OFFSETS_MS: readonly number[] = [0, 90, 30, 120, 60];

/** Atraso da respiração de cada figurante em relação ao anterior. */
export const EXTRA_IDLE_OFFSET_MS = 350;

/** Pixels por segundo; a Del anda a 80. */
export const EXTRA_WALK_SPEED = 32;

/** Pixels andados a cada troca de quadro. O ciclo tem 4 quadros (dois passos). */
export const EXTRA_WALK_PX_PER_FRAME = 6;

/** Parada em cada ponta do caminho. */
export const EXTRA_PAUSE_MS = 1500;

/** Quem tira foto do outro: a vez de cada um, o intervalo sem pose no começo dela e o flash. */
export const PHOTO_TURN_MS = 4200;
export const PHOTO_SWAP_MS = 700;
export const PHOTO_FLASH = { startMs: 2600, endMs: 2780 } as const;

/** Atraso de uma dupla em relação à outra, por pixel de altura no mapa: os dois da dupla têm o mesmo `y`. */
export const PHOTO_OFFSET_MS_PER_PX = 13;

/**
 * Distância entre os pés em que quem anda para diante da Del. Precisa passar dos 12 px do corpo
 * mais os 8 px do maior passo (`MAX_STEP_MS`), para nunca encostar nela por conta própria.
 */
export const EXTRA_STOP_DISTANCE = 28;

/** Folga acima e abaixo do corpo da Del em que ela ainda conta como no caminho. */
export const EXTRA_STOP_MARGIN = 4;
