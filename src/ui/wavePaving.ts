import type Phaser from 'phaser';
import { PALETTE } from '../config/palette';

const WAVE_PERIOD = 64;
const WAVE_AMPLITUDE = 8;
/** Acima de 1 deixa a subida íngreme e a crista cheia, como nas ondas do Largo. */
const WAVE_FULLNESS = 1.5;
const STRIPE_HEIGHT = 13;
/** Tamanho de cada pedrinha, com 1 pixel de junta já incluído. */
const STONE_WIDTH = 4;
const STONE_HEIGHT = 3;

/** Do mais escuro ao mais iluminado. O primeiro some no céu, para a faixa não terminar em corte. */
const LIGHT_STONES = [
  PALETTE.nightSky,
  PALETTE.nightShadow,
  PALETTE.stoneDark,
  PALETTE.stoneLight,
  PALETTE.theatreCream,
];
const DARK_STONES = [
  PALETTE.nightSky,
  PALETTE.nightSky,
  PALETTE.nightSky,
  PALETTE.nightShadow,
  PALETTE.stoneDark,
];
const BRIGHTEST = LIGHT_STONES.length - 1;

/** Valor fixo entre 0 e 1 por pedra, para o desenho ser igual em toda execução. */
function stoneNoise(column: number, row: number): number {
  let hash = Math.imul(column, 374761393) + Math.imul(row, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}

/**
 * Faixa de calçamento em ondas, com uma poça de luz no centro. A borda de cima acompanha a onda,
 * então `y` é a altura média dela.
 */
export function addWavePaving(
  scene: Phaser.Scene,
  y: number,
  width: number,
  height: number,
): Phaser.GameObjects.Image {
  const key = `wave-paving-${width}x${height}`;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, width, height + WAVE_AMPLITUDE);
    if (texture) {
      paintPaving(texture.context, width, height + WAVE_AMPLITUDE);
      texture.refresh();
    }
  }
  return scene.add.image(0, y - WAVE_AMPLITUDE, key).setOrigin(0);
}

function paintPaving(context: CanvasRenderingContext2D, width: number, height: number): void {
  for (let x = 0; x < width; x += 1) {
    const phase = Math.cos(((x - width / 2) / WAVE_PERIOD) * Math.PI * 2);
    const wave = Math.round(
      WAVE_AMPLITUDE * (1 - Math.tanh(WAVE_FULLNESS * phase) / Math.tanh(WAVE_FULLNESS)),
    );
    for (let y = wave; y < height; y += 1) {
      const stripe = Math.floor((y - wave) / STRIPE_HEIGHT);
      const row = Math.floor(y / STONE_HEIGHT);
      const shiftedX = x + (row % 2) * 2;
      const column = Math.floor(shiftedX / STONE_WIDTH);
      const tones = stripe % 2 === 0 ? LIGHT_STONES : DARK_STONES;

      const distance = Math.hypot(
        (column * STONE_WIDTH - width / 2) / (width * 0.5),
        (row * STONE_HEIGHT - height * 0.5) / (height * 0.78),
      );
      const light = (1 - distance) * 4.4 + 1 + (stoneNoise(column, row) - 0.5) * 0.45;
      const level = Math.max(0, Math.min(BRIGHTEST, Math.floor(light)));
      // Junta visível só onde a luz bate em cheio; no resto viraria retícula.
      const isJoint = level === BRIGHTEST && shiftedX % STONE_WIDTH === 0 && y % STONE_HEIGHT === 0;

      context.fillStyle = tones[isJoint ? level - 1 : level] ?? PALETTE.nightSky;
      context.fillRect(x, y, 1, 1);
    }
  }
}
