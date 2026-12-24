import type Phaser from 'phaser';
import { computeCanvasScale, computeZoom, GAME_HEIGHT, GAME_WIDTH } from '../config/display';

let isDetailed = false;

/** Ajusta o canvas à janela, com o detalhe escolhido por último em `setCanvasDetail`. */
export function fitCanvas(scale: Phaser.Scale.ScaleManager): void {
  // clientWidth arredonda; em telas com escala de 175% isso custaria um nível de zoom.
  const { width, height } = document.documentElement.getBoundingClientRect();
  const zoom = computeZoom(width, height, window.devicePixelRatio);
  const canvasScale = isDetailed ? computeCanvasScale(zoom, window.devicePixelRatio) : 1;
  scale.resize(GAME_WIDTH * canvasScale, GAME_HEIGHT * canvasScale);
  scale.setZoom(zoom / canvasScale);
}

/**
 * Liga ou desliga o canvas maior, que a câmera afastada precisa para não descartar pixels.
 * O tamanho do jogo na tela não muda; só a quantidade de pixels desenhados.
 */
export function setCanvasDetail(scale: Phaser.Scale.ScaleManager, detailed: boolean): void {
  if (detailed !== isDetailed) {
    isDetailed = detailed;
    fitCanvas(scale);
  }
}
