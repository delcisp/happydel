import type Phaser from 'phaser';
import { FRIENDS_PHOTO } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { PHOTO_REVEAL_MS } from '../config/photo';
import { SCENE_KEYS } from '../config/sceneKeys';
import { PHOTO_THANKS } from '../data/photo';
import type { WorldScene } from '../scenes/WorldScene';
import { createPagePicture } from './pagePicture';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { addClickZone, createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';
import { isUsingTouch } from './touchControls';

const WIDTH = 456;
const HEIGHT = 226;
const PADDING = 10;
/** Área da foto, 4 por 3, como a câmera do celular; o que sobrar de outra proporção fica de fora. */
const PICTURE = { x: PADDING, y: PADDING, width: 274, height: HEIGHT - PADDING * 2 } as const;
const TEXT_X = PICTURE.x + PICTURE.width + 14;
const DIM_ALPHA = 0.75;

/** A foto com os amigos em uma janela: ela à esquerda e o agradecimento ao lado. */
export function createPhotoView(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const dim = scene.add
    .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, hexToNumber(PALETTE.nightSky))
    .setOrigin(0);
  const plate = scene.add.graphics();
  fillPlate(plate, -2, -2, WIDTH + 4, HEIGHT + 4, PALETTE.delHair);
  fillPlate(plate, -1, -1, WIDTH + 2, HEIGHT + 2, PALETTE.theatrePink);
  fillPlate(plate, 0, 0, WIDTH, HEIGHT, PALETTE.uiWine);
  plate
    .fillStyle(hexToNumber(PALETTE.delSneakers))
    .fillRect(PICTURE.x - 3, PICTURE.y - 3, PICTURE.width + 6, PICTURE.height + 6)
    .fillStyle(hexToNumber(PALETTE.stoneDark))
    .fillRect(PICTURE.x, PICTURE.y, PICTURE.width, PICTURE.height);
  const text = addPixelText(scene, TEXT_X, PADDING + 4 - PIXEL_TEXT_CAP_TOP, PHOTO_THANKS, PALETTE.whiteLight)
    .setMaxWidth(WIDTH - TEXT_X - PADDING);
  const key = createKeyCap(scene, 0, 0, 'E');
  key.container.setPosition(WIDTH - PADDING - key.width, HEIGHT - PADDING - KEY_CAP_HEIGHT);
  const card = scene.add.container(0, 0, [plate, text, key.container]);
  const zone = addClickZone(scene, 0, 0, GAME_WIDTH, GAME_HEIGHT, () => world.talk.act('confirm'));
  const view = scene.add.container(0, 0, [dim, card, zone]).setVisible(false);
  const picture = createPagePicture(scene);
  picture.setTexture(FRIENDS_PHOTO.key);

  const left = (GAME_WIDTH - WIDTH) / 2;
  const top = (GAME_HEIGHT - HEIGHT) / 2;
  const update = (): void => {
    const { progress, openedMs, canClose } = world.photo;
    view.setVisible(progress > 0);
    key.container.setVisible(canClose && !isUsingTouch());
    if (progress === 0) {
      picture.hide();
      return;
    }
    const eased = 1 - (1 - progress) ** 3;
    const y = Math.round(GAME_HEIGHT + (top - GAME_HEIGHT) * eased);
    dim.setAlpha(DIM_ALPHA * progress);
    card.setPosition(left, y);
    picture.show(
      { ...PICTURE, x: left + PICTURE.x, y: y + PICTURE.y },
      Math.min(1, openedMs / PHOTO_REVEAL_MS),
    );
  };
  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}
