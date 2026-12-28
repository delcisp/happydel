import type Phaser from 'phaser';
import { computeCanvasScale, computeZoom, GAME_HEIGHT, GAME_WIDTH } from '../config/display';

/**
 * `jogo` é 480 × 270; `metade` basta para a câmera ir à metade do zoom; `janela` é a resolução
 * física, para os outros zooms.
 */
export type CanvasDetail = 'jogo' | 'metade' | 'janela';

let detail: CanvasDetail = 'jogo';

/** Ajusta o canvas à janela, com o detalhe escolhido por último em `setCanvasDetail`. */
export function fitCanvas(scale: Phaser.Scale.ScaleManager): void {
  // clientWidth arredonda; em telas com escala de 175% isso custaria um nível de zoom.
  const { width, height } = document.documentElement.getBoundingClientRect();
  const isHandheld = window.matchMedia('(pointer: coarse)').matches;
  const zoom = computeZoom(width, height, window.devicePixelRatio, isHandheld);
  const canvasScale = {
    jogo: () => 1,
    metade: () => computeCanvasScale(zoom, window.devicePixelRatio),
    janela: () => Math.max(1, Math.round(zoom * window.devicePixelRatio)),
  }[detail]();
  scale.resize(GAME_WIDTH * canvasScale, GAME_HEIGHT * canvasScale);
  scale.setZoom(zoom / canvasScale);
}

/**
 * Escolhe o tamanho do canvas: a câmera afastada precisa de um maior, para não descartar pixels.
 * O tamanho do jogo na tela não muda; só a quantidade de pixels desenhados.
 */
export function setCanvasDetail(scale: Phaser.Scale.ScaleManager, chosen: CanvasDetail): void {
  if (chosen !== detail) {
    detail = chosen;
    fitCanvas(scale);
  }
}
