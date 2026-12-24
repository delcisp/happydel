export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;
export const TILE_SIZE = 16;

/** Id do elemento de `index.html` que recebe o canvas. */
export const GAME_PARENT_ID = 'game';

/** Medidas fracionárias do navegador dão 3,9999 onde a conta exata daria 4. */
const ZOOM_ROUNDING_TOLERANCE = 0.001;

/**
 * Zoom CSS do canvas para uma área disponível em pixels CSS.
 *
 * Usa o maior múltiplo inteiro de pixels físicos que cabe, para que cada pixel do jogo ocupe
 * sempre o mesmo número de pixels da tela. Só quando nem 1x cabe o zoom fica fracionário:
 * perde nitidez, mas o canvas nunca passa da janela.
 */
export function computeZoom(
  availableWidth: number,
  availableHeight: number,
  devicePixelRatio: number,
): number {
  const fit = Math.min(availableWidth / GAME_WIDTH, availableHeight / GAME_HEIGHT);
  const physicalZoom = Math.floor(fit * devicePixelRatio + ZOOM_ROUNDING_TOLERANCE);
  return physicalZoom >= 1 ? physicalZoom / devicePixelRatio : fit;
}
