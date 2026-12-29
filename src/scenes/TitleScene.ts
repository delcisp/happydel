import Phaser from 'phaser';
import { DEBUG_SKIP_OPENING } from '../config/debug';
import { LEAVE_FADE_MS } from '../config/ending';
import { FADE_COLOR } from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { createTitleScreen } from '../ui/titleScreen';
import { setCanvasDetail } from './canvasSize';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.title);
  }

  create({ isReturning = false }: { readonly isReturning?: boolean }): void {
    setCanvasDetail(this.scale, 'jogo');
    if (isReturning) {
      this.cameras.main.fadeIn(LEAVE_FADE_MS, ...FADE_COLOR);
    }
    createTitleScreen(this, () =>
      this.scene.start(DEBUG_SKIP_OPENING ? SCENE_KEYS.world : SCENE_KEYS.opening),
    );
  }
}
