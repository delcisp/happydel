import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import { fitCanvas } from './canvasSize';

/** Ajusta o canvas à janela antes de qualquer tela aparecer. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.boot);
  }

  create(): void {
    const { scale } = this.game;
    fitCanvas(scale);
    // Vale pela vida inteira da página, por isso não é removido.
    window.addEventListener('resize', () => fitCanvas(scale));

    this.scene.start(SCENE_KEYS.preload);
  }
}
