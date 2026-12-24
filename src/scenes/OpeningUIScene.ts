import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { CABIN_FADE_MS, LETTERBOX_HEIGHT, LETTERBOX_MS } from '../config/opening';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { DEL_LINE, type OpeningLine } from '../data/opening';
import { Cabin } from '../ui/cabin';
import type { OpeningView, OpeningViewName } from '../ui/openingView';
import { SpeechBox } from '../ui/speechBox';
import { WindowView } from '../ui/windowView';
import { useScreenCamera } from './screenCamera';

/** Ordem de desenho: a cena ilustrada fica em 0 e as falas, por cima das faixas. */
const SHADE_DEPTH = 1;
const BARS_DEPTH = 2;

const VIEWS = { cabin: Cabin, window: WindowView } as const;

/** Faixas de cinema, cenas ilustradas e falas da abertura, por cima da OpeningScene. */
export class OpeningUIScene extends Phaser.Scene {
  private bars!: readonly Phaser.GameObjects.Rectangle[];
  private speech: SpeechBox | null = null;
  private line: OpeningLine | null = null;
  private shade!: Phaser.GameObjects.Rectangle;
  private view: OpeningView | null = null;
  /** Cena ilustrada na tela; `null` no mapa. */
  viewName: OpeningViewName | null = null;

  constructor() {
    super(SCENE_KEYS.openingUi);
  }

  create(): void {
    useScreenCamera(this);
    this.speech = null;
    this.line = null;
    this.view = null;
    this.viewName = null;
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
    this.view?.step(rawDelta, this.line === DEL_LINE && this.speech?.isTalking === true);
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

  /** Troca a cena ilustrada, ou volta ao mapa com `null`. Fazer com a tela escura. */
  showView(name: OpeningViewName | null): void {
    this.view?.destroy();
    this.view = name && new VIEWS[name](this);
    this.viewName = name;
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
