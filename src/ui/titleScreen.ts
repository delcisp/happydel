import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { PALETTE } from '../config/palette';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { addPrivacyLink } from './privacyLink';
import { createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';
import { addTitleLogo } from './titleLogo';
import { addWavePaving } from './wavePaving';

const LOGO_Y = 56;
const PAVING_Y = 172;
const PROMPT_Y = 203;
const PROMPT_PADDING_X = 10;
const PROMPT_PADDING_Y = 6;
const PROMPT_GAP = 5;
const KEY_BLINK_MS = 700;

/** Desenha a tela de título em `scene` e chama `onStart` uma vez quando o jogador inicia. */
export function createTitleScreen(scene: Phaser.Scene, onStart: () => void): void {
  addWavePaving(scene, PAVING_Y, GAME_WIDTH, GAME_HEIGHT - PAVING_Y);
  addTitleLogo(scene, GAME_WIDTH / 2, LOGO_Y);
  addPixelText(scene, 8, 8 - PIXEL_TEXT_CAP_TOP, 'Etapa 5 · conversas no Largo', PALETTE.stoneLight);
  addPixelText(
    scene,
    8,
    PAVING_Y - 16 - PIXEL_TEXT_CAP_TOP,
    'Mapa: © colaboradores do OpenStreetMap',
    PALETTE.stoneLight,
  );
  addStartPrompt(scene);
  addPrivacyLink(scene);

  scene.input.keyboard?.once('keydown-ENTER', onStart);
}

/** Placa vinho com "Pressione" e a tecla Enter, que afunda em ritmo lento. */
function addStartPrompt(scene: Phaser.Scene): void {
  const plate = scene.add.graphics();
  const text = addPixelText(scene, 0, 0, 'Pressione', PALETTE.whiteLight);
  const key = createKeyCap(scene, 0, 0, 'Enter');

  const textWidth = Math.round(text.width);
  const width = PROMPT_PADDING_X * 2 + textWidth + PROMPT_GAP + key.width;
  const height = PROMPT_PADDING_Y * 2 + KEY_CAP_HEIGHT;
  const x = Math.round((GAME_WIDTH - width) / 2);

  fillPlate(plate, x - 1, PROMPT_Y - 1, width + 2, height + 2, PALETTE.delHair);
  fillPlate(plate, x, PROMPT_Y, width, height, PALETTE.uiWine);
  text.setPosition(x + PROMPT_PADDING_X, PROMPT_Y + PROMPT_PADDING_Y + 2 - PIXEL_TEXT_CAP_TOP);
  key.container.setPosition(
    x + PROMPT_PADDING_X + textWidth + PROMPT_GAP,
    PROMPT_Y + PROMPT_PADDING_Y,
  );

  let pressed = false;
  scene.time.addEvent({
    delay: KEY_BLINK_MS,
    loop: true,
    callback: () => {
      pressed = !pressed;
      key.setPressed(pressed);
    },
  });
}
