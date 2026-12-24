import { GAME_HEIGHT, GAME_WIDTH } from './display';

export const POSTCARD_FILE = 'happydel-postal.png';

/** Pixels da imagem por pixel do jogo: 1920 × 1080. */
export const POSTCARD_SCALE = 4;

/** Medidas em pixels do jogo. */
export const POSTCARD_BORDER = 6;
export const POSTCARD_FOOTER = 36;

/** A foto dentro da moldura. */
export const POSTCARD_WINDOW = {
  x: POSTCARD_BORDER,
  y: POSTCARD_BORDER,
  width: GAME_WIDTH - POSTCARD_BORDER * 2,
  height: GAME_HEIGHT - POSTCARD_BORDER - POSTCARD_FOOTER,
} as const;

export const POSTCARD_FLASH_MS = 350;
