import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { WorldScene } from '../scenes/WorldScene';
import { PAUSE_EVENT } from '../scenes/worldTalk';
import { addClickZone, fillPlate } from './shapes';

const WIDTH = 23;
const HEIGHT = 15;
const X = GAME_WIDTH - WIDTH - 8;
const Y = 4;
/** Área do toque, maior que o desenho. */
const TOUCH = { x: 440, y: 0, width: 40, height: 34 } as const;

/** Botão de pausa no canto; no teclado, Esc. Em conversa, telescópio ou foto, Esc é deles. */
export function createPauseButton(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const icon = scene.add.graphics();
  fillPlate(icon, X - 1, Y - 1, WIDTH + 2, HEIGHT + 2, PALETTE.delHair);
  fillPlate(icon, X, Y, WIDTH, HEIGHT, PALETTE.uiWine);
  icon
    .fillStyle(hexToNumber(PALETTE.whiteLight))
    .fillRect(X + 7, Y + 4, 3, 7)
    .fillRect(X + 13, Y + 4, 3, 7);

  const pause = (): void => {
    if (world.isOccupied) {
      return;
    }
    scene.scene.pause(SCENE_KEYS.world).pause().launch(SCENE_KEYS.pause);
  };
  const zone = addClickZone(scene, TOUCH.x, TOUCH.y, TOUCH.width, TOUCH.height, pause);

  const update = (): void => {
    const canPause = world.talk.conversation === null && !world.isOccupied;
    icon.setVisible(canPause);
    zone.setVisible(canPause);
  };
  scene.events.on('update', update);
  world.events.on(PAUSE_EVENT, pause);
  scene.events.once('shutdown', () => {
    scene.events.off('update', update);
    world.events.off(PAUSE_EVENT, pause);
  });
}
