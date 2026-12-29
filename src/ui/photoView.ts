import type Phaser from 'phaser';
import { FRIENDS_PHOTO } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { PHOTO_REVEAL_MS } from '../config/photo';
import { SCENE_KEYS } from '../config/sceneKeys';
import { PHOTO_CAPTION } from '../data/photo';
import type { WorldScene } from '../scenes/WorldScene';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { addClickZone, createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';
import { isUsingTouch } from './touchControls';

/** Área da imagem no papel; a foto pode ter qualquer tamanho, de preferência 3 por 2. */
const PICTURE = { width: 288, height: 192 } as const;
const BORDER = 10;
const FOOTER = 26;
const PAPER_WIDTH = PICTURE.width + BORDER * 2;
const PAPER_HEIGHT = PICTURE.height + BORDER + FOOTER;
const KEY_MARGIN = 8;
const DIM_ALPHA = 0.75;

/** A foto na mão da Del: o papel sobe, e a imagem aparece aos poucos. */
export function createPhotoView(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const dim = scene.add
    .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, hexToNumber(PALETTE.nightSky))
    .setOrigin(0);
  const paper = scene.add.graphics();
  fillPlate(paper, -1, -1, PAPER_WIDTH + 2, PAPER_HEIGHT + 2, PALETTE.delHair);
  fillPlate(paper, 0, 0, PAPER_WIDTH, PAPER_HEIGHT, PALETTE.delSneakers);
  paper
    .fillStyle(hexToNumber(PALETTE.stoneDark))
    .fillRect(BORDER, BORDER, PICTURE.width, PICTURE.height);
  const picture = scene.add.image(BORDER, BORDER, FRIENDS_PHOTO.key).setOrigin(0);
  fitPicture(picture);
  const photo = scene.add.container(0, 0, [paper, picture]);
  if (PHOTO_CAPTION !== null) {
    const top = BORDER + PICTURE.height + (FOOTER - PIXEL_TEXT_CAP_HEIGHT) / 2;
    const caption = addPixelText(scene, 0, Math.round(top) - PIXEL_TEXT_CAP_TOP, PHOTO_CAPTION, PALETTE.uiWine);
    photo.add(caption.setX(Math.round((PAPER_WIDTH - caption.width) / 2)));
  }
  const key = createKeyCap(scene, 0, 0, 'E');
  key.container.setPosition(
    GAME_WIDTH - KEY_MARGIN - key.width,
    GAME_HEIGHT - KEY_MARGIN - KEY_CAP_HEIGHT,
  );
  const zone = addClickZone(scene, 0, 0, GAME_WIDTH, GAME_HEIGHT, () => world.talk.act('confirm'));
  const view = scene.add.container(0, 0, [dim, photo, key.container, zone]).setVisible(false);

  const top = Math.round((GAME_HEIGHT - PAPER_HEIGHT) / 2);
  const update = (): void => {
    const { progress, openedMs, canClose } = world.photo;
    view.setVisible(progress > 0);
    key.container.setVisible(canClose && !isUsingTouch());
    if (progress > 0) {
      const eased = 1 - (1 - progress) ** 3;
      dim.setAlpha(DIM_ALPHA * progress);
      photo.setPosition(
        Math.round((GAME_WIDTH - PAPER_WIDTH) / 2),
        Math.round(GAME_HEIGHT + (top - GAME_HEIGHT) * eased),
      );
      picture.setAlpha(Math.min(1, openedMs / PHOTO_REVEAL_MS));
    }
  };
  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}

/** Cobre a área sem deformar: o que sobra fica de fora. */
function fitPicture(picture: Phaser.GameObjects.Image): void {
  const { width, height } = picture;
  const scale = Math.max(PICTURE.width / width, PICTURE.height / height);
  const cropWidth = PICTURE.width / scale;
  const cropHeight = PICTURE.height / scale;
  const cropX = (width - cropWidth) / 2;
  const cropY = (height - cropHeight) / 2;
  picture
    .setScale(scale)
    .setCrop(cropX, cropY, cropWidth, cropHeight)
    .setPosition(BORDER - cropX * scale, BORDER - cropY * scale);
}
