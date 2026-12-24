import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { CABIN_FADE_MS, LETTERBOX_HEIGHT, LETTERBOX_MS } from '../config/opening';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { DEL_LINE, type OpeningLine } from '../data/opening';
import { Cabin } from '../ui/cabin';
import { SpeechBox } from '../ui/speechBox';
import { useScreenCamera } from './screenCamera';

/** Ordem de desenho: a cena do carro fica em 0 e as falas, por cima das faixas. */
const SHADE_DEPTH = 1;
const BARS_DEPTH = 2;

/** Faixas de cinema, cena dentro do carro e falas da abertura, por cima da OpeningScene. */
export class OpeningUIScene extends Phaser.Scene {
  private bars!: readonly Phaser.GameObjects.Rectangle[];
  private speech: SpeechBox | null = null;
  private line: OpeningLine | null = null;
  private shade!: Phaser.GameObjects.Rectangle;
  private cabin: Cabin | null = null;

  constructor() {
    super(SCENE_KEYS.openingUi);
  }

  create(): void {
    useScreenCamera(this);
    this.speech = null;
    this.line = null;
    this.cabin = null;
    this.shade = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, hexToNumber(PALETTE.nightSky))
      .setOrigin(0)
      .setAlpha(0)
      .setDepth(SHADE_DEPTH);
    const color = hexToNumber(PALETTE.delHair);
    this.bars = [0, GAME_HEIGHT - LETTERBOX_HEIGHT].map((y) =>
      this.add.rectangle(0, y, GAME_WIDTH, LETTERBOX_HEIGHT, color).setOrigin(0).setDepth(BARS_DEPTH),
    );
  }

  override update(): void {
    const { rawDelta } = this.game.loop;
    this.speech?.step(rawDelta);
    this.cabin?.step(rawDelta, this.line === DEL_LINE && this.speech?.isTalking === true);
  }

  say(line: OpeningLine): void {
    this.hush();
    this.line = line;
    this.speech = new SpeechBox(this, line);
  }

  /** Escurece (1) ou clareia (0) tudo o que está atrás das faixas. */
  fadeShade(alpha: 0 | 1): void {
    this.tweens.add({ targets: this.shade, alpha, duration: CABIN_FADE_MS });
  }

  /** Troca o mapa pela cena de dentro do carro, ou volta. Fazer com a tela escura. */
  showCabin(isVisible: boolean): void {
    this.cabin?.destroy();
    this.cabin = isVisible ? new Cabin(this) : null;
  }

  get isInCabin(): boolean {
    return this.cabin !== null;
  }

  hush(): void {
    this.speech?.destroy();
    this.speech = null;
    this.line = null;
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
