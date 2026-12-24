/** Pixels por segundo. */
export const WALK_SPEED = 80;

/**
 * Pixels andados a cada troca de quadro. O ciclo tem 4 quadros (dois passos).
 * A animação segue a distância, e não o relógio, para o pé não patinar se a velocidade mudar.
 * No desenho de lado o pé apoiado recua uns 12 px por passo: 6 aqui seria exato, mas daria
 * mais de 6 passos por segundo, uma corridinha. 8 dá 5 passos por segundo.
 */
export const WALK_PX_PER_FRAME = 8;

export const IDLE_FRAME_MS = 800;

/** Teto de tempo por quadro: depois de um travamento a Del anda no máximo 20 px de uma vez. */
export const MAX_STEP_MS = 250;

/** Corpo que esbarra nos obstáculos, em pixels: só a área dos pés, para passar rente às fachadas. */
export const FEET_BODY_WIDTH = 12;
export const FEET_BODY_HEIGHT = 8;
