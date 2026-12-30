import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import {
  POSTCARD_FILE,
  POSTCARD_FLASH_MS,
  POSTCARD_FOOTER,
  POSTCARD_SCALE,
  POSTCARD_WINDOW,
} from '../config/postcard';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { SoundScene } from '../scenes/SoundScene';
import type { WorldScene } from '../scenes/WorldScene';
import type { PostcardShot } from '../systems/postcard';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { addTheatreView } from './telescopeView';
import { addTitleLogo } from './titleLogo';

const TEXTURE_KEY = 'postal';
const POSTCARD_TEXT = 'Uma noite no centro de Manaus';
const SIDE_MARGIN = 14;

/** O que entra na foto, já na ordem de desenho. */
interface Picture extends PostcardShot {
  readonly objects: readonly Phaser.GameObjects.GameObject[];
}

/** Tecla P: salva um postal da cena no aparelho, fora de conversa. */
export function createPostcardKey(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  let isBusy = false;
  let isSaving = false;
  const onSaved = (): void => {
    isSaving = false;
  };

  scene.input.keyboard?.on('keydown-P', (event: KeyboardEvent) => {
    const { talk, telescope, photo } = world;
    const isBlocked =
      isBusy || isSaving || photo.isBusy || talk.conversation !== null || (telescope.isBusy && !telescope.isOpen);
    if (isBlocked || event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    isBusy = true;
    // A imagem fica pronta depois; até lá a textura dela está em uso.
    isSaving = true;
    scene.scene.get<SoundScene>(SCENE_KEYS.sound).playEffect('postal');
    if (telescope.isOpen) {
      const view = addTheatreView(scene);
      paintPostcard(scene, { objects: view, frame: POSTCARD_WINDOW, zoom: POSTCARD_SCALE }, onSaved);
      view.forEach((image) => image.destroy());
    } else {
      paintPostcard(scene, world.takePicture(), onSaved);
    }
    // Depois da foto: o clarão é só o retorno na tela.
    scene.cameras.main.flash(POSTCARD_FLASH_MS, 255, 255, 255, true);
    scene.time.delayedCall(POSTCARD_FLASH_MS, () => {
      isBusy = false;
    });
  });
}

/** Pinta em uma textura fora da tela, então a interface nunca entra na foto. */
function paintPostcard(
  scene: Phaser.Scene,
  { objects, frame, zoom }: Picture,
  onSaved: () => void,
): void {
  const postcard = scene.textures.addDynamicTexture(
    TEXTURE_KEY,
    GAME_WIDTH * POSTCARD_SCALE,
    GAME_HEIGHT * POSTCARD_SCALE,
  );
  if (!postcard) {
    onSaved();
    return;
  }
  const { camera } = postcard;
  const windowOffset = (POSTCARD_WINDOW.x * POSTCARD_SCALE) / zoom;
  camera
    .setOrigin(0)
    .setZoom(zoom)
    .setScroll(frame.x - windowOffset, frame.y - windowOffset);
  postcard.draw([...objects]).render();

  // A moldura vem por cima e cobre o que passou da janela.
  const border = addBorder(scene);
  camera.setZoom(POSTCARD_SCALE).setScroll(0, 0);
  postcard.draw(border).render();
  border.forEach((part) => part.destroy());

  postcard.snapshot((image) => {
    postcard.destroy();
    onSaved();
    if (image instanceof HTMLImageElement) {
      saveImage(image.src, POSTCARD_FILE);
    }
  });
}

/** Papel creme, com o letreiro e o subtítulo da tela inicial no rodapé. */
function addBorder(scene: Phaser.Scene): Phaser.GameObjects.GameObject[] {
  const { x, y, width, height } = POSTCARD_WINDOW;
  const paper = scene.add
    .graphics()
    .fillStyle(hexToNumber(PALETTE.delBag))
    .fillRect(0, 0, GAME_WIDTH, y)
    .fillRect(0, y + height, GAME_WIDTH, POSTCARD_FOOTER)
    .fillRect(0, 0, x, GAME_HEIGHT)
    .fillRect(x + width, 0, x, GAME_HEIGHT);

  // Metade do tamanho da tela inicial: cada pixel do letreiro vira 2 × 2 na imagem.
  const logo = addTitleLogo(scene, 0, 0).setScale(0.5);
  const footerMiddle = y + height + POSTCARD_FOOTER / 2;
  logo.setPosition(SIDE_MARGIN, footerMiddle - logo.displayHeight / 2);

  const textTop = Math.round(footerMiddle - PIXEL_TEXT_CAP_HEIGHT / 2) - PIXEL_TEXT_CAP_TOP;
  const text = addPixelText(scene, 0, textTop, POSTCARD_TEXT, PALETTE.uiWine);
  text.setX(GAME_WIDTH - SIDE_MARGIN - Math.round(text.width));
  return [paper, logo, text];
}

/** Baixa a imagem no aparelho de quem joga. Nada vai para servidor. */
function saveImage(url: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
}
