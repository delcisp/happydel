import type Phaser from 'phaser';
import { GAME_HEIGHT, TILE_SIZE } from '../config/display';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { DEL_HEIGHT } from '../entities/Del';
import type { WorldScene } from '../scenes/WorldScene';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';

const SCREEN_MARGIN = 8;
const PADDING = 8;
const TAG_HEIGHT = PIXEL_TEXT_CAP_HEIGHT + 6;
/** Quanto a placa do título sobe acima da moldura, como nas fichas da Del. */
const TAG_OVERLAP = 7;
const KEY_GAP = 2;
const WORD_GAP = 5;
const ARROW_KEYS = ['←', '↑', '↓', '→'];
const LETTER_KEYS = ['W', 'A', 'S', 'D'];

/** Desenha em `scene` as instruções da tela de teste. */
export function createTestHud(scene: Phaser.Scene): void {
  const frame = scene.add.graphics();
  const panel = scene.add.container(SCREEN_MARGIN, SCREEN_MARGIN, frame);

  const rowY = TAG_HEIGHT + 4;
  let x = PADDING;
  const addWord = (word: string): void => {
    const text = addPixelText(scene, x, rowY + 2 - PIXEL_TEXT_CAP_TOP, word, PALETTE.whiteLight);
    panel.add(text);
    x += Math.round(text.width) + WORD_GAP;
  };
  const addKeys = (labels: readonly string[]): void => {
    for (const label of labels) {
      const key = createKeyCap(scene, x, rowY, label);
      panel.add(key.container);
      x += key.width + KEY_GAP;
    }
    x += WORD_GAP - KEY_GAP;
  };
  addWord('Setas');
  addKeys(ARROW_KEYS);
  addWord('ou');
  addKeys(LETTER_KEYS);

  const width = x - WORD_GAP + PADDING;
  const height = rowY + KEY_CAP_HEIGHT + PADDING - 2;
  const title = addPixelText(
    scene,
    PADDING + 6,
    3 - PIXEL_TEXT_CAP_TOP,
    'Tela de teste',
    PALETTE.whiteLight,
  );
  panel.add(title);

  fillPlate(frame, 0, TAG_OVERLAP, width, height - TAG_OVERLAP, PALETTE.theatrePink);
  fillPlate(frame, 1, TAG_OVERLAP + 1, width - 2, height - TAG_OVERLAP - 2, PALETTE.nightSky);
  fillPlate(frame, PADDING, 0, Math.round(title.width) + 12, TAG_HEIGHT, PALETTE.uiWine);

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
    const player = world.getPlayer();
    const camera = world.getCameraPosition();
    const playerX = player.x - camera.x;
    const feetY = player.y - camera.y;
    const isCovered =
      playerX < panel.x + width + TILE_SIZE &&
      feetY > panel.y - TILE_SIZE &&
      feetY - DEL_HEIGHT < panel.y + height + TILE_SIZE;
    if (isCovered) {
      panel.setY(panel.y === top ? bottom : top);
    }
  };

  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}
