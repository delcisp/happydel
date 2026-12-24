import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { GROUP_GREETING, NPCS } from '../data/npcs';
import type { Npc } from '../entities/Npc';
import type { WorldScene } from '../scenes/WorldScene';
import type { Conversation } from '../systems/talk';
import { createDialogueBox } from './dialogueBox';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';

const GAP_ABOVE_HEAD = 4;
const KEY_BLINK_MS = 700;
const BALLOON_PADDING_X = 5;
const BALLOON_PADDING_Y = 4;
const BALLOON_BODY_HEIGHT = PIXEL_TEXT_CAP_HEIGHT + BALLOON_PADDING_Y * 2;
const BALLOON_TAIL_HEIGHT = 3;
const BALLOON_HEIGHT = BALLOON_BODY_HEIGHT + BALLOON_TAIL_HEIGHT;

/** Indicador da tecla E, balões e caixa de conversa. Lê o que mostrar na WorldScene. */
export function createTalkOverlay(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const balloons = NPCS.filter(({ greets }) => greets).map(() => createBalloon(scene));
  const prompt = createPrompt(scene);
  let shown: Conversation | null = null;
  let box: Phaser.GameObjects.Container | null = null;

  /** Põe a ponta de baixo de `mark` sobre a cabeça, em pixels da tela, com a câmera em qualquer zoom. */
  const placeAbove = (mark: Phaser.GameObjects.Container, npc: Npc, lift: number): void => {
    const camera = world.getCameraPosition();
    const scale = GAME_WIDTH / camera.width;
    mark
      .setPosition(
        Math.round((npc.x - camera.x) * scale),
        Math.round((npc.headY - camera.y) * scale) - GAP_ABOVE_HEAD - lift,
      )
      .setVisible(true);
  };

  const update = (): void => {
    const { conversation, prompted, greeters, npcs } = world.talk;
    balloons.forEach((balloon, index) => {
      const npc = greeters[index];
      balloon.setVisible(false);
      if (npc) {
        placeAbove(balloon, npc, 0);
      }
    });
    prompt.setVisible(false);
    if (prompted) {
      placeAbove(prompt, prompted, greeters.includes(prompted) ? BALLOON_HEIGHT + 2 : 0);
    }

    if (conversation !== shown) {
      shown = conversation;
      box?.destroy();
      const npc = npcs.find(({ id }) => id === conversation?.id);
      box =
        conversation && npc
          ? createDialogueBox(scene, conversation, { frame: npc.restFrame, headRow: npc.headRow }, () =>
              world.talk.act('confirm'),
            )
          : null;
    }
  };

  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}

/** Tecla E que afunda em ritmo lento. A posição é a do meio da base. */
function createPrompt(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const key = createKeyCap(scene, 0, 0, 'E');
  const left = -Math.floor(key.width / 2);
  const outline = scene.add.graphics();
  fillPlate(outline, left - 1, -KEY_CAP_HEIGHT - 1, key.width + 2, KEY_CAP_HEIGHT + 2, PALETTE.delHair);
  key.container.setPosition(left, -KEY_CAP_HEIGHT);

  let pressed = false;
  scene.time.addEvent({
    delay: KEY_BLINK_MS,
    loop: true,
    callback: () => {
      pressed = !pressed;
      key.setPressed(pressed);
    },
  });
  return scene.add.container(0, 0, [outline, key.container]).setVisible(false);
}

/** Balão creme do "Oi!". A posição é a da ponta. */
function createBalloon(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const text = addPixelText(scene, 0, 0, GROUP_GREETING, PALETTE.uiWine);
  const width = Math.round(text.width) + BALLOON_PADDING_X * 2;
  const left = -Math.floor(width / 2);
  const top = -BALLOON_HEIGHT;
  text.setPosition(left + BALLOON_PADDING_X, top + BALLOON_PADDING_Y - PIXEL_TEXT_CAP_TOP);

  const shape = scene.add.graphics();
  const drawTail = (extra: number): void => {
    for (let row = 0; row < BALLOON_TAIL_HEIGHT; row++) {
      const half = BALLOON_TAIL_HEIGHT - 1 - row + extra;
      shape.fillRect(-half, -BALLOON_TAIL_HEIGHT + row, half * 2 + 1, 1);
    }
  };
  fillPlate(shape, left - 1, top - 1, width + 2, BALLOON_BODY_HEIGHT + 2, PALETTE.delHair);
  drawTail(1);
  fillPlate(shape, left, top, width, BALLOON_BODY_HEIGHT, PALETTE.delBag);
  drawTail(0);
  return scene.add.container(0, 0, [shape, text]).setVisible(false);
}
