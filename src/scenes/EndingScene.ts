import {
  BOARDED_MS,
  CROSSING_X,
  FAREWELL_DELAY_MS,
  FAREWELL_FADE_MS,
  FAREWELL_HOLD_MS,
  FAREWELL_MOVE_MS,
  PICKUP_DISTANCE,
  WAIT_MS,
} from '../config/ending';
import { BEAT_MS, DOOR_X, FADE_COLOR, SIDEWALK_X } from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { PICKUP_MS, pickupDistance } from '../systems/carRide';
import type { Rect } from '../systems/collision';
import type { Listener } from '../systems/soundMix';
import { StreetCutscene, type Script } from './StreetCutscene';

/**
 * Final, sem controle do jogador e sem falas: a Del atravessa a rua, o carro encosta, ela entra e
 * vai embora, e a câmera se despede do Largo. Depois volta para a tela inicial.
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
    return this.isOver ? null : { x: this.del.x, y: this.del.y, place: 'largo' };
  }

  protected *play(): Script {
    yield* this.walkTo({ x: this.stop.x + SIDEWALK_X, y: this.del.y });
    this.turn('up');
    yield* this.idle(WAIT_MS);
    yield* this.arrive();
    yield* this.getIn();
    yield* this.leave(0, FAREWELL_DELAY_MS);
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
    yield* this.moveInSeat(false);
    for (const door of [1, 0] as const) {
      yield* this.moveDoor(door);
    }
    yield* this.idle(BOARDED_MS);
  }

  private *farewell(): Script {
    this.moveCamera(() => this.wideFrame(this.largoSubject, this.largoSubject), FAREWELL_MOVE_MS);
    yield* this.leave(FAREWELL_DELAY_MS, FAREWELL_DELAY_MS + FAREWELL_MOVE_MS);
    yield* this.idle(FAREWELL_HOLD_MS);
    this.isOver = true;
    this.cameras.main.fadeOut(FAREWELL_FADE_MS, ...FADE_COLOR);
    this.ui.cameras.main.fadeOut(FAREWELL_FADE_MS, ...FADE_COLOR);
    yield* this.idle(FAREWELL_FADE_MS);
  }
}
