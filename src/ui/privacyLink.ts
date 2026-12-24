import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';
import { PALETTE } from '../config/palette';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { createKeyCap } from './shapes';

const PRIVACY_PAGE = 'privacidade.html';
const MARGIN = 8;
const GAP = 5;

/** Põe "Privacidade" e a tecla P no alto à direita. Clique ou tecla abre o aviso em outra aba. */
export function addPrivacyLink(scene: Phaser.Scene): void {
  const key = createKeyCap(scene, 0, 0, 'P');
  const keyX = GAME_WIDTH - MARGIN - key.width;
  key.container.setPosition(keyX, MARGIN - 2);

  const label = addPixelText(scene, 0, MARGIN - PIXEL_TEXT_CAP_TOP, 'Privacidade', PALETTE.stoneLight);
  const labelX = keyX - GAP - Math.round(label.width);
  label.setX(labelX);

  scene.add
    .zone(labelX - 4, 0, GAME_WIDTH - labelX + 4, 26)
    .setOrigin(0)
    .setInteractive({ useHandCursor: true })
    .on('pointerup', openPrivacyPage);
  scene.input.keyboard?.on('keydown-P', (event: KeyboardEvent) => {
    if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
      openPrivacyPage();
    }
  });
}

function openPrivacyPage(): void {
  window.open(PRIVACY_PAGE, '_blank', 'noopener');
}
