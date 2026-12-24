import type Phaser from 'phaser';
import { LARGO_LIGHT } from '../config/assets';
import type { LightMap } from '../systems/light';

/** Lê os pixels da imagem de luz uma vez; depois a consulta não passa mais pela imagem. */
export function readLightMap(scene: Phaser.Scene): LightMap {
  const image = scene.textures.get(LARGO_LIGHT.key).getSourceImage() as HTMLImageElement;
  const { width, height } = image;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('O navegador não abriu um canvas para ler a luz do mapa.');
  }
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  return { width, height, cellSize: LARGO_LIGHT.cellSize, data };
}
