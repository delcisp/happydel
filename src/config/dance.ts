import { DANCE_FRAME_MS } from './extras';

/** Distância entre os pés da Del e o ponto da dança para a tecla E aparecer, em pixels. */
export const DANCE_DISTANCE = 26;

/** Batidas da música entre uma luz e a seguinte (cada batida dura cerca de 0,6 s). */
export const BEATS_PER_LIGHT = 2;

/** Batidas que a luz leva da ponta da faixa até a tecla. */
export const LIGHT_TRAVEL_BEATS = 4;

/** Batidas de preparação antes da primeira luz de cada sequência. */
export const LEAD_BEATS = 4;

/** Folga para acertar, antes e depois da batida: cerca de 0,28 s para cada lado. */
export const HIT_WINDOW_BEATS = 0.45;

/** Quanto tempo a Del fica no passo, em batidas, antes de voltar a olhar para o palco. */
export const STEP_BEATS = 0.9;
/** Pulinho do passo, em pixels, na primeira parte dele. */
export const STEP_HOP_PX = 2;
export const STEP_HOP_BEATS = 0.35;

/** Batida da dança na pausa da música, entre uma volta e outra: a média de `STAGE_BEATS`. */
export const PAUSE_BEAT_MS = 620;

/** Um salto maior que este no relógio da música é uma volta nova, e não tempo que passou. */
export const CLOCK_JUMP_MS = DANCE_FRAME_MS * 2;

/** Quanto a câmera sobe durante a dança, para a banda aparecer inteira. */
export const DANCE_CAMERA_LIFT = 54;
export const DANCE_CAMERA_MS = 600;

/** A fala recém-aberta ignora o toque que ainda era da dança. */
export const LINE_GUARD_MS = 450;
