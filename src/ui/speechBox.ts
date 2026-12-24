import type Phaser from 'phaser';
import { PORTRAIT_SHEET } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { LETTER_MS, MIN_TALK_MS, MOUTH_FRAME_MS } from '../config/opening';
import { PALETTE } from '../config/palette';
import type { OpeningLine } from '../data/opening';
import { addPixelText, PIXEL_TEXT_CAP_HEIGHT, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { fillPlate } from './shapes';

const WIDTH = 288;
const HEIGHT = 72;
const X = (GAME_WIDTH - WIDTH) / 2;
const Y = GAME_HEIGHT - HEIGHT - 6;
/** Espessura da borda de cada placa. */
const BORDER = 2;
const PORTRAIT_X = 6;
const TEXT_GAP = 12;
const NAME_Y = -5;
const NAME_PADDING_X = 7;
const NAME_PADDING_Y = 4;
const TEXT_Y = 28;

const PORTRAIT_COLUMNS = 2;

/** Por cima de tudo na interface. */
const DEPTH = 10;

/** Caixa de fala sem escolhas: retrato, nome por cima da moldura e o texto letra a letra. */
export class SpeechBox {
  private readonly container: Phaser.GameObjects.Container;
  private readonly portrait: Phaser.GameObjects.Image | null = null;
  private readonly text: Phaser.GameObjects.BitmapText;
  private spokenMs = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly line: OpeningLine,
  ) {
    const frame = scene.add.graphics();
    const rim = BORDER + 1;
    fillPlate(frame, -1, -1, WIDTH + 2, HEIGHT + 2, PALETTE.delHair);
    fillPlate(frame, 0, 0, WIDTH, HEIGHT, PALETTE.delBag);
    fillPlate(frame, BORDER, BORDER, WIDTH - BORDER * 2, HEIGHT - BORDER * 2, PALETTE.theatrePink);
    fillPlate(frame, rim, rim, WIDTH - rim * 2, HEIGHT - rim * 2, PALETTE.nightSky);

    let textX = PORTRAIT_X + TEXT_GAP;
    if (line.portraitRow !== null) {
      this.portrait = scene.add
        .image(PORTRAIT_X, PORTRAIT_X, PORTRAIT_SHEET.key, line.portraitRow * PORTRAIT_COLUMNS)
        .setOrigin(0);
      textX += PORTRAIT_SHEET.frameWidth;
    }

    const name = addPixelText(
      scene,
      textX + NAME_PADDING_X,
      NAME_Y + NAME_PADDING_Y - PIXEL_TEXT_CAP_TOP,
      line.speaker,
      PALETTE.whiteLight,
    );
    const nameWidth = Math.round(name.width) + NAME_PADDING_X * 2;
    const nameHeight = PIXEL_TEXT_CAP_HEIGHT + NAME_PADDING_Y * 2;
    fillPlate(frame, textX - 1, NAME_Y - 1, nameWidth + 2, nameHeight + 2, PALETTE.delHair);
    fillPlate(frame, textX, NAME_Y, nameWidth, nameHeight, PALETTE.uiWine);

    this.text = addPixelText(scene, textX, TEXT_Y, '', PALETTE.whiteLight);
    this.container = scene.add.container(X, Y, [frame, name, this.text]).setDepth(DEPTH);
    if (this.portrait) {
      this.container.add(this.portrait);
    }
  }

  get spokenText(): string {
    return this.line.text;
  }

  step(elapsedMs: number): void {
    this.spokenMs += elapsedMs;
    const letters = Math.floor(this.spokenMs / LETTER_MS);
    this.text.setText(this.line.text.slice(0, letters));
    if (this.portrait && this.line.portraitRow !== null) {
      const isMouthOpen =
        this.isTalking && Math.floor(this.spokenMs / MOUTH_FRAME_MS) % 2 === 0;
      this.portrait.setFrame(this.line.portraitRow * PORTRAIT_COLUMNS + (isMouthOpen ? 1 : 0));
    }
  }

  get isTalking(): boolean {
    return this.spokenMs < Math.max(MIN_TALK_MS, this.line.text.length * LETTER_MS);
  }

  destroy(): void {
    this.container.destroy();
  }
}
