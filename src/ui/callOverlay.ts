import type Phaser from 'phaser';
import { CALL_HEAD_HEIGHT } from '../config/calls';
import { GAME_WIDTH } from '../config/display';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { WorldScene } from '../scenes/WorldScene';
import { aboveHead, createBalloon } from './balloon';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';

const SCREEN_MARGIN = 4;
/** A fala de quem está no alto da tela desce até aqui, para caber inteira. */
const HIGHEST_TIP = 20;
/** Quanto desce para não ficar atrás da dica da missão e do aviso, que tem duas linhas. */
const BELOW_HINT = 22;
const BELOW_DONE = 36;
/** As outras peças da interface ficam em 0. */
const BEHIND_INTERFACE = -1;
const OUTLINE = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => [x, y] as const));

/** Chamadas dos donos das barracas: balão de perto, texto pequeno de longe. */
export function createCallOverlay(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  let shown = '';
  let mark: Phaser.GameObjects.Container | null = null;

  const update = (): void => {
    const call = world.currentCall;
    const id = call ? `${call.caller.x},${call.caller.y},${call.isNear},${call.line}` : '';
    if (id !== shown) {
      shown = id;
      mark?.destroy();
      mark = call && (call.isNear ? createBalloon : createWhisper)(scene, call.line).setDepth(BEHIND_INTERFACE);
    }
    if (mark && call) {
      const { x, y } = call.caller;
      const at = aboveHead(x, y - CALL_HEAD_HEIGHT, world.getCameraPosition());
      // Perto da borda, a fala inteira continua na tela.
      const half = Math.ceil(mark.getBounds().width / 2) + SCREEN_MARGIN;
      const { step, completed } = world.missions;
      const highest = HIGHEST_TIP + (completed ? BELOW_DONE : step ? BELOW_HINT : 0);
      mark
        .setPosition(Math.min(Math.max(at.x, half), GAME_WIDTH - half), Math.max(at.y, highest))
        .setVisible(true);
    }
  };

  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}

/** Texto sem balão, com contorno escuro para aparecer sobre qualquer fundo. A posição é a do meio da base. */
function createWhisper(scene: Phaser.Scene, line: string): Phaser.GameObjects.Container {
  const write = (x: number, y: number, color: string): Phaser.GameObjects.BitmapText =>
    addPixelText(scene, x, y - PIXEL_TEXT_CAP_HEIGHT - PIXEL_TEXT_CAP_TOP, line, color);
  const face = write(0, 0, PALETTE.whiteLight);
  const left = -Math.round(face.width / 2);
  const outline = OUTLINE.map(([x, y]) => write(left + x, y, PALETTE.delHair));
  return scene.add.container(0, 0, [...outline, face.setX(left)]).setVisible(false);
}
