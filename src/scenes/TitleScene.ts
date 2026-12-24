import Phaser from 'phaser';
import { DEBUG_SKIP_OPENING } from '../config/debug';
import { SCENE_KEYS } from '../config/sceneKeys';
import { createTitleScreen } from '../ui/titleScreen';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.title);
  }

  create(): void {
    createTitleScreen(this, () =>
      this.scene.start(DEBUG_SKIP_OPENING ? SCENE_KEYS.world : SCENE_KEYS.opening),
    );
  }
}
