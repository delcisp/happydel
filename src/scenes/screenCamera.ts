import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';

/** Quantos pixels do canvas cada pixel do jogo ocupa. */
export function canvasScale(scene: Phaser.Scene): number {
  return scene.scale.width / GAME_WIDTH;
}

/** Mantém a cena na tela de 480 × 270, qualquer que seja o tamanho do canvas. */
export function useScreenCamera(scene: Phaser.Scene): void {
  const camera = scene.cameras.main.setOrigin(0);
  const fit = (): void => {
    camera.setZoom(canvasScale(scene));
  };
  fit();
  scene.scale.on(Phaser.Scale.Events.RESIZE, fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, fit);
  });
}
