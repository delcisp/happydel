import type Phaser from 'phaser';
import { CALL_HEAD_HEIGHT } from '../config/calls';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { GROUP_GREETING, NPCS } from '../data/npcs';
import type { SoundScene } from '../scenes/SoundScene';
import type { WorldScene } from '../scenes/WorldScene';
import type { Conversation } from '../systems/talk';
import { aboveHead, BALLOON_HEIGHT, createBalloon } from './balloon';
import { createDialogueBox } from './dialogueBox';
import { createKeyCap, fillPlate, KEY_CAP_HEIGHT } from './shapes';

const KEY_BLINK_MS = 700;
/** Entre os pés e a tecla, quando ela fica embaixo. */
const BELOW_FEET = 10;

/** Indicador da tecla E, balões e caixa de conversa. Lê o que mostrar na WorldScene. */
export function createTalkOverlay(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const balloons = NPCS.filter(({ greets }) => greets).map(() => createBalloon(scene, GROUP_GREETING));
  const prompt = createPrompt(scene);
  let shown: Conversation | null = null;
  let box: Phaser.GameObjects.Container | null = null;

  /** Põe a ponta de baixo de `mark` sobre a cabeça, `lift` pixels acima. */
  const placeAbove = (
    mark: Phaser.GameObjects.Container,
    { x, headY }: { readonly x: number; readonly headY: number },
    lift: number,
  ): void => {
    const at = aboveHead(x, headY, world.getCameraPosition());
    mark.setPosition(at.x, at.y - lift).setVisible(true);
  };

  const update = (): void => {
    const { conversation, prompted, greeters, portrait } = world.talk;
    balloons.forEach((balloon, index) => {
      const npc = greeters[index];
      balloon.setVisible(false);
      if (npc) {
        placeAbove(balloon, npc, 0);
      }
    });
    prompt.setVisible(false);
    if (prompted) {
      // Acima do balão de quem também está falando.
      const caller = world.currentCall?.caller;
      const isSpeaking =
        greeters.includes(prompted) || (caller?.x === prompted.x && caller.y === prompted.y);
      placeAbove(prompt, prompted, isSpeaking ? BALLOON_HEIGHT + 2 : 0);
    } else if (world.telescope.isPrompted) {
      placeAbove(prompt, world.telescope, 0);
    } else if (world.photo.prompted) {
      const { x, y } = world.photo.prompted;
      placeAbove(prompt, { x, headY: y - CALL_HEAD_HEIGHT }, 0);
      if (world.photo.isDelAbove) {
        // Com a Del logo acima, a tecla cobriria o rosto dela: vai para baixo dos pés.
        prompt.y += CALL_HEAD_HEIGHT + KEY_CAP_HEIGHT + BELOW_FEET;
      }
    } else if (world.call.prompted) {
      const { x, y } = world.call.prompted;
      placeAbove(prompt, { x, headY: y - CALL_HEAD_HEIGHT }, 0);
    } else if (world.monument.isPrompted) {
      placeAbove(prompt, world.monument, 0);
    }

    if (conversation !== shown) {
      if (!shown) {
        scene.scene.get<SoundScene>(SCENE_KEYS.sound).playEffect('conversa');
      }
      shown = conversation;
      box?.destroy();
      box =
        conversation && portrait
          ? createDialogueBox(scene, conversation, portrait, (index) => world.talk.choose(index))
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
