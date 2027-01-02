import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import { createCallOverlay } from '../ui/callOverlay';
import { createDanceOverlay } from '../ui/danceOverlay';
import { createKeysHint } from '../ui/keysHint';
import { createMissionHint } from '../ui/missionHint';
import { createPhotoView } from '../ui/photoView';
import { createPostcardKey } from '../ui/postcard';
import { createTalkOverlay } from '../ui/talkOverlay';
import { createTelescopeView } from '../ui/telescopeView';
import { createTouchControls } from '../ui/touchControls';
import { useScreenCamera } from './screenCamera';

/** Interface desenhada por cima da WorldScene, sem acompanhar a câmera dela. */
export class UIScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.ui);
  }

  create(): void {
    useScreenCamera(this);
    createKeysHint(this);
    createMissionHint(this);
    createCallOverlay(this);
    createDanceOverlay(this);
    createTalkOverlay(this);
    createTelescopeView(this);
    createPhotoView(this);
    createPostcardKey(this);
    createTouchControls(this);
  }
}
