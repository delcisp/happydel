import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import { createTitleScreen } from '../ui/titleScreen';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.title);
  }

  create(): void {
    createTitleScreen(this, () => this.scene.start(SCENE_KEYS.world));
  }
}
