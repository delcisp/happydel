import Phaser from 'phaser';
import { DOME_VIEW_GLOW, THEATRE_VIEW, THEATRE_VIEW_GLOW } from '../config/assets';
import { DOME_VIEW_LIGHT } from '../config/call';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { WorldScene } from '../scenes/WorldScene';
import { glowAlpha, irisHalfWidth, irisRadius } from '../systems/telescope';
import { createKeyCap, KEY_CAP_HEIGHT } from './shapes';
import { isUsingTouch } from './touchControls';

const KEY_MARGIN = 8;
/** O preto em volta da luneta aparece e some neste começo da passagem, sem piscar. */
const FADE_SHARE = 0.2;

/** A frente do Teatro vista pelo telescópio, em tela cheia. O círculo da luneta abre e fecha. */
export function createTelescopeView(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const { telescope } = world;
  const [picture, glow] = addTheatreView(scene);
  const dome = scene.add
    .image(DOME_VIEW_LIGHT.x, DOME_VIEW_LIGHT.y, DOME_VIEW_GLOW.key)
    .setOrigin(0)
    .setBlendMode(Phaser.BlendModes.ADD);
  const iris = scene.add.graphics();
  const key = createKeyCap(scene, 0, 0, 'E');
  key.container.setPosition(
    GAME_WIDTH - KEY_MARGIN - key.width,
    GAME_HEIGHT - KEY_MARGIN - KEY_CAP_HEIGHT,
  );
  const view = scene.add.container(0, 0, [picture, glow, dome, key.container, iris]).setVisible(false);

  const update = (): void => {
    const { progress } = telescope;
    view.setVisible(progress > 0);
    key.container.setVisible(!isUsingTouch());
    if (progress > 0) {
      // Só na passagem o mapa aparece por trás; depois a vista cobre tudo.
      view.setAlpha(Math.min(1, progress / FADE_SHARE));
      dome.setVisible(world.isDomeLit);
      glow.setAlpha(glowAlpha(scene.time.now));
      drawIris(iris, irisRadius(progress));
    }
  };
  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}

/** A pintura e, por cima, as luzes que cintilam. */
export function addTheatreView(
  scene: Phaser.Scene,
): [Phaser.GameObjects.Image, Phaser.GameObjects.Image] {
  return [
    scene.add.image(0, 0, THEATRE_VIEW.key).setOrigin(0),
    scene.add.image(0, 0, THEATRE_VIEW_GLOW.key).setOrigin(0).setAlpha(glowAlpha(scene.time.now)),
  ];
}

/** Cobre de escuro, linha por linha, o que está fora do círculo. */
function drawIris(iris: Phaser.GameObjects.Graphics, radius: number): void {
  iris.clear().fillStyle(hexToNumber(PALETTE.delHair));
  for (let row = 0; row < GAME_HEIGHT; row++) {
    const side = GAME_WIDTH / 2 - irisHalfWidth(radius, row);
    if (side > 0) {
      iris.fillRect(0, row, side, 1).fillRect(GAME_WIDTH - side, row, side, 1);
    }
  }
}
