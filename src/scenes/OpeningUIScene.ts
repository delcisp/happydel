import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { LETTERBOX_HEIGHT, LETTERBOX_MS } from '../config/opening';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { OpeningLine } from '../data/opening';
import { SpeechBox } from '../ui/speechBox';
import { useScreenCamera } from './screenCamera';

/** Faixas de cinema e falas da abertura, por cima da OpeningScene. */
export class OpeningUIScene extends Phaser.Scene {
  private bars!: readonly Phaser.GameObjects.Rectangle[];
  private speech: SpeechBox | null = null;

  constructor() {
    super(SCENE_KEYS.openingUi);
  }

  create(): void {
    useScreenCamera(this);
    this.speech = null;
    const color = hexToNumber(PALETTE.delHair);
    this.bars = [0, GAME_HEIGHT - LETTERBOX_HEIGHT].map((y) =>
      this.add.rectangle(0, y, GAME_WIDTH, LETTERBOX_HEIGHT, color).setOrigin(0),
    );
  }

  override update(): void {
    this.speech?.step(this.game.loop.rawDelta);
  }

  say(line: OpeningLine): void {
    this.hush();
    this.speech = new SpeechBox(this, line);
  }

  hush(): void {
    this.speech?.destroy();
    this.speech = null;
  }

  /** As faixas saem da tela: o controle vai ser liberado. */
  openBars(): void {
    this.bars.forEach((bar, index) => {
      const y = index === 0 ? -LETTERBOX_HEIGHT : GAME_HEIGHT;
      this.tweens.add({ targets: bar, y, duration: LETTERBOX_MS, ease: 'Sine.easeInOut' });
    });
  }

  get spokenText(): string | null {
    return this.speech?.spokenText ?? null;
  }
}
