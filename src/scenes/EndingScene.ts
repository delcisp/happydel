import {
  BOARDED_MS,
  CROSSING_X,
  DEPARTURE_MS,
  FAREWELL_FADE_MS,
  FAREWELL_HOLD_MS,
  FAREWELL_READ_MS,
  PICKUP_DISTANCE,
  RIDE_HOME_BEAT_MS,
  RIDE_HOME_PAUSE_MS,
  RIDE_HOME_SMILE_MS,
  WAIT_MS,
} from '../config/ending';
import {
  BEAT_MS,
  CAR_GONE_DISTANCE,
  DISSOLVE_MS,
  DOOR_X,
  FADE_COLOR,
  LETTER_MS,
  SIDEWALK_X,
} from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { DEL_FAREWELL, DRIVER_FAREWELL } from '../data/ending';
import { PICKUP_MS, pickupDistance } from '../systems/carRide';
import type { Rect } from '../systems/collision';
import type { Listener } from '../systems/soundMix';
import { StreetCutscene, type Script } from './StreetCutscene';

/**
 * Final, sem controle do jogador, no caminho inverso da abertura: a Del atravessa a rua, o carro
 * encosta, ela entra, conversa com o motorista e vai embora, e a câmera se despede do Largo.
 * Depois volta para a tela inicial.
 */
export class EndingScene extends StreetCutscene {
  private isOver = false;

  constructor() {
    super(SCENE_KEYS.ending);
  }

  protected placeCast(): void {
    this.isOver = false;
    this.car.driveTo(this.stop.y - PICKUP_DISTANCE);
    this.del.placeAt({ x: this.stop.x + CROSSING_X, y: this.del.y });
  }

  protected firstFrame(): Rect {
    return this.stopFrame();
  }

  /** Quem ouve fica na rua, mesmo depois que o carro sai; `null` quando a tela escurece. */
  get listener(): Listener | null {
    if (this.isOver) {
      return null;
    }
    const place = this.ui.viewName === null ? 'largo' : 'carro';
    return { x: this.del.x, y: this.del.y, place };
  }

  protected *play(): Script {
    yield* this.walkTo({ x: this.stop.x + SIDEWALK_X, y: this.del.y });
    this.turn('up');
    yield* this.idle(WAIT_MS);
    yield* this.arrive();
    yield* this.getIn();
    yield* this.rideHome();
    yield* this.farewell();
    this.scene.stop(SCENE_KEYS.openingUi);
    this.scene.start(SCENE_KEYS.title, { isReturning: true });
  }

  private *arrive(): Script {
    for (let elapsed = 0; elapsed < PICKUP_MS; ) {
      const ms = yield;
      elapsed += ms;
      this.car.driveTo(this.stop.y - pickupDistance(elapsed));
      this.car.runEngine(ms, true);
    }
    this.car.setBraking(true);
    this.turn('left');
    yield* this.idle(BEAT_MS);
    // O brilho do freio cobriria o cabelo dela (BUG-19).
    this.car.setBraking(false);
  }

  private *getIn(): Script {
    for (const door of [1, 2] as const) {
      yield* this.moveDoor(door);
    }
    yield* this.walkTo({ x: this.stop.x + DOOR_X, y: this.del.y });
    // Senta de frente, como se levantou na abertura.
    this.turn('down');
    yield* this.idle(BEAT_MS);
    yield* this.moveInSeat(false);
    for (const door of [1, 0] as const) {
      yield* this.moveDoor(door);
    }
    yield* this.idle(BOARDED_MS);
  }

  /** De dentro do carro, já andando: o motorista pergunta, ela responde e sorri. */
  private *rideHome(): Script {
    const departedMs = yield* this.leave(0, DEPARTURE_MS);
    this.ui.dissolveTo('home');
    yield* this.leave(departedMs, departedMs + DISSOLVE_MS);
    // A cena ilustrada cobre o mapa: a câmera já vai para o Largo.
    this.car.driveTo(this.stop.y + CAR_GONE_DISTANCE);
    this.moveCamera(() => this.wideFrame(this.largoSubject, this.largoSubject), 0);
    yield* this.idle(RIDE_HOME_PAUSE_MS);
    yield* this.say(DRIVER_FAREWELL);
    yield* this.idle(RIDE_HOME_BEAT_MS);
    yield* this.say(DEL_FAREWELL, DEL_FAREWELL.text.length * LETTER_MS + FAREWELL_READ_MS);
    yield* this.idle(RIDE_HOME_SMILE_MS);
  }

  /** O Largo aceso, e a tela escurece. */
  private *farewell(): Script {
    this.ui.dissolveToMap();
    yield* this.idle(DISSOLVE_MS + FAREWELL_HOLD_MS);
    this.isOver = true;
    this.cameras.main.fadeOut(FAREWELL_FADE_MS, ...FADE_COLOR);
    this.ui.cameras.main.fadeOut(FAREWELL_FADE_MS, ...FADE_COLOR);
    yield* this.idle(FAREWELL_FADE_MS);
  }
}
