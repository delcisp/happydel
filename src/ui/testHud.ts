import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, TILE_SIZE } from '../config/display';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { DEL_HEIGHT } from '../entities/Del';
import type { WorldScene } from '../scenes/WorldScene';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';

const SCREEN_MARGIN = 4;
const PADDING_X = 6;
const PADDING_Y = 3;
const KEY_GAP = 1;
const WORD_GAP = 5;
const ARROW_KEYS = ['←', '↑', '↓', '→'];
const LETTER_KEYS = ['W', 'A', 'S', 'D'];

/** Desenha em `scene` uma faixa com o nome da etapa e as teclas. */
export function createTestHud(scene: Phaser.Scene): void {
  const frame = scene.add.graphics();
  const panel = scene.add.container(SCREEN_MARGIN, SCREEN_MARGIN, frame);

  let x = PADDING_X;
  const addWord = (word: string): void => {
    const y = PADDING_Y + 2 - PIXEL_TEXT_CAP_TOP;
    const text = addPixelText(scene, x, y, word, PALETTE.whiteLight);
    panel.add(text);
    x += Math.round(text.width) + WORD_GAP;
  };
  const addKeys = (labels: readonly string[]): void => {
    for (const label of labels) {
      const key = createKeyCap(scene, x, PADDING_Y, label);
      panel.add(key.container);
      x += key.width + KEY_GAP;
    }
    x += WORD_GAP - KEY_GAP;
  };
  addWord('Etapa 5');
  addKeys(ARROW_KEYS);
  addWord('ou');
  addKeys(LETTER_KEYS);

  const width = x - WORD_GAP + PADDING_X;
  const height = KEY_CAP_HEIGHT + PADDING_Y * 2;
  fillPlate(frame, 0, 0, width, height, PALETTE.uiWine);

  keepPlayerVisible(scene, panel, width, height);
}

/** Nos cantos do mundo a Del chega até o painel; nesse caso o painel troca de ponta. */
function keepPlayerVisible(
  scene: Phaser.Scene,
  panel: Phaser.GameObjects.Container,
  width: number,
  height: number,
): void {
  const top = SCREEN_MARGIN;
  const bottom = GAME_HEIGHT - SCREEN_MARGIN - height;
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);

  const update = (): void => {
    panel.setVisible(world.talk.conversation === null);
    const player = world.getPlayer();
    const camera = world.getCameraPosition();
    // Com a câmera afastada a Del fica menor na tela, e o painel não.
    const scale = GAME_WIDTH / camera.width;
    const playerX = (player.x - camera.x) * scale;
    const feetY = (player.y - camera.y) * scale;
    const isCovered =
      playerX < panel.x + width + TILE_SIZE &&
      feetY > panel.y - TILE_SIZE &&
      feetY - DEL_HEIGHT * scale < panel.y + height + TILE_SIZE;
    if (isCovered) {
      panel.setY(panel.y === top ? bottom : top);
    }
  };

  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}
