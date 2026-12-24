import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import { createCallOverlay } from '../ui/callOverlay';
import { createPostcardKey } from '../ui/postcard';
import { createTalkOverlay } from '../ui/talkOverlay';
import { createTelescopeView } from '../ui/telescopeView';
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
    createCallOverlay(this);
    createTalkOverlay(this);
    createTelescopeView(this);
    createPostcardKey(this);
  }
}
