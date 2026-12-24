import type Phaser from 'phaser';
import { PALETTE } from '../config/palette';
import type { NamedPoint } from '../systems/mapObjects';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { fillPlate } from './shapes';

const PADDING_X = 4;
const PADDING_Y = 3;

/** Escreve os nomes dos lugares da planta, cada um em uma placa centrada no seu ponto. */
export function addMapLabels(scene: Phaser.Scene, labels: readonly NamedPoint[]): void {
  for (const { name, x, y } of labels) {
    const plate = scene.add.graphics();
    const text = addPixelText(scene, 0, 0, name, PALETTE.whiteLight);
    const width = Math.round(text.width) + PADDING_X * 2;
    const height = PIXEL_TEXT_CAP_HEIGHT + PADDING_Y * 2;
    // Canto em pixel inteiro: junto com a câmera, também inteira, evita tremor e borrão.
    const left = Math.round(x - width / 2);
    const top = Math.round(y - height / 2);
    fillPlate(plate, left, top, width, height, PALETTE.nightSky);
    text.setPosition(left + PADDING_X, top + PADDING_Y - PIXEL_TEXT_CAP_TOP);
  }
}
