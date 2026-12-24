import { GAME_WIDTH } from '../config/display';
import { POSTCARD_SCALE, POSTCARD_WINDOW } from '../config/postcard';
import { vistaFrame, type Size } from './cameraFrame';
import type { Rect } from './collision';

/** O que sai na foto do postal e quantos pixels da imagem cada pixel do mapa ocupa. */
export interface PostcardShot {
  readonly frame: Rect;
  readonly zoom: number;
}

/**
 * Foto do que a câmera mostra, com a `figure` inteira. O zoom é sempre inteiro, para os pixels
 * saírem iguais: com a câmera afastada, pode aparecer um pouco mais do mapa que na tela.
 */
export function postcardShot(camera: Rect, figure: Rect, map: Size): PostcardShot {
  const zoom = Math.max(1, Math.floor((GAME_WIDTH * POSTCARD_SCALE) / camera.width));
  const canvas = {
    width: POSTCARD_WINDOW.width * POSTCARD_SCALE,
    height: POSTCARD_WINDOW.height * POSTCARD_SCALE,
  };
  return { frame: vistaFrame(camera, figure, map, zoom, canvas), zoom };
}
