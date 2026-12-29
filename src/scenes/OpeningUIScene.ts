import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { DISSOLVE_MS, LETTERBOX_HEIGHT, LETTERBOX_MS } from '../config/opening';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { OpeningLine } from '../data/opening';
import { Cabin } from '../ui/cabin';
import type { OpeningView, OpeningViewName } from '../ui/openingView';
import { SpeechBox } from '../ui/speechBox';
import { WindowView } from '../ui/windowView';
import { useScreenCamera } from './screenCamera';

/** Ordem de desenho: a cena ilustrada fica em 0 e as falas, por cima das faixas. */
const BARS_DEPTH = 2;

const VIEWS: Readonly<Record<OpeningViewName, (scene: Phaser.Scene) => OpeningView>> = {
  ride: (scene) => new Cabin(scene, 'chegando'),
  window: (scene) => new WindowView(scene),
  answer: (scene) => new Cabin(scene, 'parado'),
  home: (scene) => new Cabin(scene, 'indo'),
};

/** Faixas de cinema, cenas ilustradas e falas da abertura e do final, por cima do mapa. */
export class OpeningUIScene extends Phaser.Scene {
  private bars!: readonly Phaser.GameObjects.Rectangle[];
  private speech: SpeechBox | null = null;
  private line: OpeningLine | null = null;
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
    const color = hexToNumber(PALETTE.delHair);
    this.bars = [0, GAME_HEIGHT - LETTERBOX_HEIGHT].map((y) =>
      this.add.rectangle(0, y, GAME_WIDTH, LETTERBOX_HEIGHT, color).setOrigin(0).setDepth(BARS_DEPTH),
    );
  }

  override update(): void {
    const { rawDelta } = this.game.loop;
    this.speech?.step(rawDelta);
    // Quem fala sem retrato já está na cena: é a Del.
    const isDelTalking = this.line?.portraitRow === null && this.speech?.isTalking === true;
    this.view?.step(rawDelta, isDelTalking);
  }

  say(line: OpeningLine): void {
    this.hush();
    this.line = line;
    this.speech = new SpeechBox(this, line);
  }

  /** Corte direto para outra cena ilustrada. */
  cutTo(name: OpeningViewName): void {
    this.view?.container.destroy();
    this.view = VIEWS[name](this);
    this.viewName = name;
  }

  /** A cena ilustrada aparece aos poucos por cima do mapa. */
  dissolveTo(name: OpeningViewName): void {
    this.cutTo(name);
    if (this.view) {
      this.fade(this.view.container, 0, 1);
    }
  }

  /** A cena ilustrada some aos poucos e mostra o mapa que está atrás. */
  dissolveToMap(): void {
    const { view } = this;
    this.viewName = null;
    if (view) {
      this.fade(view.container, 1, 0, () => {
        view.container.destroy();
        this.view = null;
      });
    }
  }

  /** O conjunto inteiro como uma imagem só; o alfa peça por peça mostraria a rua através do carro. */
  private fade(
    container: Phaser.GameObjects.Container,
    from: number,
    to: number,
    onComplete?: () => void,
  ): void {
    container.enableFilters().setFiltersForceComposite(true);
    // Sem WebGL não há filtro: some peça por peça mesmo, para a abertura não parar.
    const target = container.filterCamera ?? container;
    target.setAlpha(from);
    this.tweens.add({
      targets: target,
      alpha: to,
      duration: DISSOLVE_MS,
      onComplete: () => {
        container.setFiltersForceComposite(false);
        onComplete?.();
      },
    });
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
