import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import { createBoatPhoto } from '../ui/boatPhoto';
import { createCallOverlay } from '../ui/callOverlay';
import { createKeysHint } from '../ui/keysHint';
import { createMissionHint } from '../ui/missionHint';
import { createPauseButton } from '../ui/pauseButton';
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
    createTalkOverlay(this);
    createTelescopeView(this);
    createBoatPhoto(this);
    createPauseButton(this);
    createPhotoView(this);
    createPostcardKey(this);
    createTouchControls(this);
  }
}
