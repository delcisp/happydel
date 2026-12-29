import {
  ARRIVAL_SUBJECT,
  BEAT_MS,
  CAMERA_FOLLOW_MS,
  CAR_ARRIVAL_MS,
  CAR_GONE_DISTANCE,
  CAR_LEAVING_MS,
  DISSOLVE_MS,
  LETTERBOX_MS,
  LINE_MS,
  REVEAL_HOLD_MS,
  REVEAL_MOVE_MS,
  RIDE_MS,
  SIDEWALK_X,
  SILENCE_MS,
  WALK_TURN_X,
  WINDOW_LOOK_MS,
} from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { CAR_INSIDE_LEAD_MS } from '../config/sound';
import { DEL_LINE, DRIVER_LINE, type OpeningLine } from '../data/opening';
import { followFrame } from '../systems/cameraFrame';
import { arrivalDistance } from '../systems/carRide';
import type { Rect } from '../systems/collision';
import type { Listener } from '../systems/soundMix';
import type { DebugOpening } from '../types/debug';
import type { SoundScene } from './SoundScene';
import { StreetCutscene, type Script } from './StreetCutscene';

/** O som de dentro do carro começa um pouco antes da imagem. */
const INSIDE_SOUND_MS = CAR_ARRIVAL_MS - CAR_INSIDE_LEAD_MS;

/**
 * Abertura, sem controle do jogador: o carro chega à Paróquia, a Del desce e anda até o Largo,
 * e a câmera mostra a praça.
 * Termina com ela no ponto em que a WorldScene começa, com a mesma câmera, para a troca não aparecer.
 */
export class OpeningScene extends StreetCutscene {
  constructor() {
    super(SCENE_KEYS.opening);
  }

  protected placeCast(): void {
    this.car.driveTo(this.stop.y - arrivalDistance(0));
    this.del.setVisible(false);
  }

  protected firstFrame(): Rect {
    return this.wideFrame(ARRIVAL_SUBJECT, this.carMiddle());
  }

  /** De onde se ouvem os sons: o carro até a Del descer, e depois ela. */
  get listener(): Listener {
    const { x, y } = this.del.visible ? this.del : this.car;
    const { viewName } = this.ui;
    return { x, y, place: viewName === null ? 'largo' : viewName === 'window' ? 'janela' : 'carro' };
  }

  override getState(): DebugOpening {
    return { ...super.getState(), line: this.ui.spokenText, view: this.ui.viewName };
  }

  protected *play(): Script {
    yield* this.drive(0, CAR_ARRIVAL_MS);
    this.ui.dissolveTo('ride');
    yield* this.drive(CAR_ARRIVAL_MS, CAR_ARRIVAL_MS + DISSOLVE_MS);
    yield* this.talk();
    yield* this.getOut();
    yield* this.leave(0, CAR_LEAVING_MS);
    this.car.driveTo(this.stop.y + CAR_GONE_DISTANCE);
    this.moveCamera(() => this.delFrame(), CAMERA_FOLLOW_MS);
    // Desvia do poste pela frente e para antes da lixeira e do banco.
    yield* this.walkTo({ x: WALK_TURN_X, y: this.del.y });
    yield* this.walkTo({ x: WALK_TURN_X, y: this.start.y });
    yield* this.walkTo(this.start);
    yield* this.reveal();
    this.scene.stop(SCENE_KEYS.openingUi);
    this.scene.start(SCENE_KEYS.world);
  }

  /** O carro vem pela rua. A freada é vista de dentro, então aqui ele não chega a parar. */
  private *drive(fromMs: number, toMs: number): Script {
    for (let elapsed = fromMs; elapsed < toMs; ) {
      const ms = yield;
      if (elapsed < INSIDE_SOUND_MS && elapsed + ms >= INSIDE_SOUND_MS) {
        this.scene.get<SoundScene>(SCENE_KEYS.sound).playEffect('carro-dentro');
      }
      elapsed += ms;
      this.car.driveTo(this.stop.y - arrivalDistance(elapsed));
      this.car.runEngine(ms, true);
    }
  }

  /** De dentro do carro: ele para, o motorista pergunta, ela olha a praça e responde. */
  private *talk(): Script {
    // A cena ilustrada cobre o mapa: o carro e a câmera já vão para onde ela vai descer.
    this.car.driveTo(this.stop.y);
    this.car.setBraking(true);
    this.moveCamera(() => this.stopFrame(), 0);
    yield* this.idle(RIDE_MS - DISSOLVE_MS);
    yield* this.say(DRIVER_LINE);
    this.ui.cutTo('window');
    yield* this.idle(WINDOW_LOOK_MS);
    this.ui.cutTo('answer');
    yield* this.idle(SILENCE_MS);
    yield* this.say(DEL_LINE);
    this.ui.dissolveToMap();
    yield* this.idle(DISSOLVE_MS);
  }

  /** A câmera se afasta, mostra o Largo aceso e volta para a Del, já com o quadro do jogo. */
  private *reveal(): Script {
    this.turn('down');
    this.moveCamera(() => this.revealFrame(), REVEAL_MOVE_MS);
    yield* this.idle(REVEAL_MOVE_MS + REVEAL_HOLD_MS);
    this.moveCamera(() => this.delFrame(), REVEAL_MOVE_MS);
    yield* this.idle(REVEAL_MOVE_MS - LETTERBOX_MS);
    this.ui.openBars();
    yield* this.idle(LETTERBOX_MS);
  }

  private *say(line: OpeningLine): Script {
    this.ui.say(line);
    yield* this.idle(LINE_MS);
    this.ui.hush();
  }

  private *getOut(): Script {
    // O brilho do freio cobriria o cabelo dela ao se levantar (BUG-19).
    this.car.setBraking(false);
    for (const door of [1, 2] as const) {
      yield* this.moveDoor(door);
    }
    yield* this.moveInSeat(true);
    yield* this.walkTo({ x: this.stop.x + SIDEWALK_X, y: this.del.y });
    this.turn('down');
    for (const door of [1, 0] as const) {
      yield* this.moveDoor(door);
    }
    yield* this.idle(BEAT_MS);
  }

  /** O mesmo enquadramento da WorldScene. */
  private delFrame(): Rect {
    return followFrame(this.delFigure(), this.mapSize);
  }

  private revealFrame(): Rect {
    return this.wideFrame(this.largoSubject, this.delFigure());
  }
}
