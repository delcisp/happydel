import Phaser from 'phaser';
import { computeZoom } from '../config/display';
import { SCENE_KEYS } from '../config/sceneKeys';

/** Ajusta o canvas à janela antes de qualquer tela aparecer. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.boot);
  }

  create(): void {
    const { scale } = this.game;
    const fitToWindow = (): void => {
      // clientWidth arredonda; em telas com escala de 175% isso custaria um nível de zoom.
      const { width, height } = document.documentElement.getBoundingClientRect();
      scale.setZoom(computeZoom(width, height, window.devicePixelRatio));
    };

    fitToWindow();
    // Vale pela vida inteira da página, por isso não é removido.
    window.addEventListener('resize', fitToWindow);

    this.scene.start(SCENE_KEYS.preload);
  }
}
