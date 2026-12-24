import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import { createTalkOverlay } from '../ui/talkOverlay';
import { createTestHud } from '../ui/testHud';
import { useScreenCamera } from './screenCamera';

/** Interface desenhada por cima da WorldScene, sem acompanhar a câmera dela. */
export class UIScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.ui);
  }

  create(): void {
    useScreenCamera(this);
    createTestHud(this);
    createTalkOverlay(this);
  }
}
