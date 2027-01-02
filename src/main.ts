import Phaser from 'phaser';
import { DEBUG_ENABLED } from './config/debug';
import { GAME_HEIGHT, GAME_PARENT_ID, GAME_WIDTH } from './config/display';
import { PALETTE } from './config/palette';
import { BootScene } from './scenes/BootScene';
import { installDebugHook } from './scenes/debugHook';
import { EndingScene } from './scenes/EndingScene';
import { freeLostTouches, TOUCH_POINTERS } from './scenes/freeLostTouches';
import { OpeningScene } from './scenes/OpeningScene';
import { OpeningUIScene } from './scenes/OpeningUIScene';
import { PauseScene } from './scenes/PauseScene';
import { PreloadScene } from './scenes/PreloadScene';
import { SoundScene } from './scenes/SoundScene';
import { TitleScene } from './scenes/TitleScene';
import { UIScene } from './scenes/UIScene';
import { WorldScene } from './scenes/WorldScene';
import { watchGraphics } from './ui/pageNotice';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: GAME_PARENT_ID,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: PALETTE.nightSky,
  pixelArt: true,
  roundPixels: true,
  // O tamanho e o zoom são calculados em BootScene; a centralização é do CSS de index.html.
  scale: { mode: Phaser.Scale.NONE },
  input: { activePointers: TOUCH_POINTERS },
  scene: [
    BootScene,
    PreloadScene,
    TitleScene,
    OpeningScene,
    EndingScene,
    OpeningUIScene,
    WorldScene,
    UIScene,
    PauseScene,
    SoundScene,
  ],
});

freeLostTouches(game);
watchGraphics(game);

// O aviso "Vire o celular" cobre o jogo: sem isto, o toque nele passaria a fala que está atrás.
for (const type of ['touchstart', 'touchend'] as const) {
  document
    .getElementById('vire')
    ?.addEventListener(type, (event) => event.preventDefault(), { passive: false });
}

if (DEBUG_ENABLED) {
  installDebugHook(game);
}
