import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from '../ui/pixelFont';
import { addClickZone, fillPlate } from '../ui/shapes';
import { useScreenCamera } from './screenCamera';

const DIM_ALPHA = 0.6;
const WIDTH = 168;
const HEIGHT = 96;
const LEFT = (GAME_WIDTH - WIDTH) / 2;
const TOP = (GAME_HEIGHT - HEIGHT) / 2;
const PADDING = 10;
const BUTTON_HEIGHT = 24;
const BUTTON_GAP = 5;
const FIRST_BUTTON_Y = TOP + 31;

/** O jogo parado, com o menu por cima: retomar ou começar novamente. */
export class PauseScene extends Phaser.Scene {
  private selected = 0;

  constructor() {
    super(SCENE_KEYS.pause);
  }

  create(): void {
    useScreenCamera(this);
    this.sound.pauseAll();
    this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, hexToNumber(PALETTE.nightSky), DIM_ALPHA)
      .setOrigin(0);
    const plate = this.add.graphics();
    fillPlate(plate, LEFT - 2, TOP - 2, WIDTH + 4, HEIGHT + 4, PALETTE.delHair);
    fillPlate(plate, LEFT - 1, TOP - 1, WIDTH + 2, HEIGHT + 2, PALETTE.theatrePink);
    fillPlate(plate, LEFT, TOP, WIDTH, HEIGHT, PALETTE.uiWine);
    centerText(addPixelText(this, 0, TOP + PADDING - PIXEL_TEXT_CAP_TOP, 'Jogo pausado', PALETTE.lampLight));

    const options = [
      { label: 'Retomar', choose: () => this.resumeGame() },
      { label: 'Começar novamente', choose: () => this.restartGame() },
    ];
    const marks = options.map(({ label, choose }, index) => {
      const y = FIRST_BUTTON_Y + index * (BUTTON_HEIGHT + BUTTON_GAP);
      const face = this.add.graphics();
      const text = addPixelText(
        this,
        0,
        y + (BUTTON_HEIGHT - PIXEL_TEXT_CAP_HEIGHT) / 2 - PIXEL_TEXT_CAP_TOP,
        label,
        PALETTE.whiteLight,
      );
      centerText(text);
      addClickZone(this, LEFT + PADDING, y, WIDTH - PADDING * 2, BUTTON_HEIGHT, choose).on(
        'pointerover',
        () => select(index),
      );
      return (isSelected: boolean): void => {
        face.clear();
        fillPlate(
          face,
          LEFT + PADDING,
          y,
          WIDTH - PADDING * 2,
          BUTTON_HEIGHT,
          isSelected ? PALETTE.delBag : PALETTE.delHair,
        );
        text.setTint(hexToNumber(isSelected ? PALETTE.uiWine : PALETTE.delBag));
      };
    });
    const select = (index: number): void => {
      this.selected = index;
      marks.forEach((mark, at) => mark(at === index));
    };
    select(0);

    this.input.keyboard?.on('keydown', ({ key, repeat }: KeyboardEvent) => {
      if (repeat) {
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(key)) {
        select(1 - this.selected);
      } else if (['e', 'E', 'Enter', ' '].includes(key)) {
        options[this.selected]?.choose();
      } else if (key === 'Escape') {
        this.resumeGame();
      }
    });
  }

  private resumeGame(): void {
    this.sound.resumeAll();
    // Quem soltou a seta com o jogo parado não pode continuar andando.
    this.scene.get(SCENE_KEYS.world).input.keyboard?.resetKeys();
    this.scene.resume(SCENE_KEYS.world).resume(SCENE_KEYS.ui).stop();
  }

  /** Volta à tela inicial: o jogo não guarda nada, então tudo recomeça. */
  private restartGame(): void {
    this.sound.resumeAll();
    this.scene.stop(SCENE_KEYS.ui).stop(SCENE_KEYS.world).start(SCENE_KEYS.title, { isReturning: true });
  }
}

function centerText(text: Phaser.GameObjects.BitmapText): void {
  text.setX(Math.round((GAME_WIDTH - text.width) / 2));
}
