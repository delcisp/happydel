export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;
export const TILE_SIZE = 16;

/** Id do elemento de `index.html` que recebe o canvas. */
export const GAME_PARENT_ID = 'game';

/** Medidas fracionárias do navegador dão 3,9999 onde a conta exata daria 4. */
const ZOOM_ROUNDING_TOLERANCE = 0.001;

/**
 * Pixels CSS que cada pixel do jogo ocupa em uma área disponível em pixels CSS.
 *
 * Usa o maior múltiplo inteiro de pixels físicos que cabe, para que cada pixel do jogo ocupe
 * sempre o mesmo número de pixels da tela. Só fica fracionário quando nem 1x cabe e no
 * celular, que é pequeno e denso: ali vale mais ocupar a tela toda para ler as falas. Aí perde nitidez, mas o canvas nunca passa da janela.
 */
export function computeZoom(
  availableWidth: number,
  availableHeight: number,
  devicePixelRatio: number,
  isHandheld = false,
): number {
  const fit = Math.min(availableWidth / GAME_WIDTH, availableHeight / GAME_HEIGHT);
  if (isHandheld) {
    return fit;
  }
  const physicalZoom = Math.floor(fit * devicePixelRatio + ZOOM_ROUNDING_TOLERANCE);
  return physicalZoom >= 1 ? physicalZoom / devicePixelRatio : fit;
}

/**
 * Pixels do canvas por pixel do jogo com a câmera afastada, para o zoom de `computeZoom`.
 *
 * É o menor canvas em que a câmera pode ir à metade do zoom sem descartar pixels: 2 se cada pixel
 * do jogo ocupa um número par de pixels físicos e, se for ímpar, a resolução física inteira.
 */
export function computeCanvasScale(zoom: number, devicePixelRatio: number): number {
  const physicalZoom = Math.max(1, Math.round(zoom * devicePixelRatio));
  return physicalZoom % 2 === 0 ? 2 : physicalZoom;
}
