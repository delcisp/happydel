import Phaser from 'phaser';
import { DEL_SHEET, LARGO_BACKGROUND, LARGO_MAP, LARGO_MURMUR } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import {
  ARRIVAL_SUBJECT,
  BEAT_MS,
  CABIN_FADE_MS,
  CABIN_LOOK_MS,
  CABIN_SMILE_MS,
  CAMERA_CLOSE_IN_MS,
  CAMERA_FOLLOW_MS,
  CAR_CURB_OFFSET,
  CAR_LEAVING_MS,
  CROSSING_MS,
  DOOR_FRAME_MS,
  DOOR_X,
  FADE_IN_MS,
  GET_OUT_MS,
  LINE_MS,
  MURMUR_FADE_MS,
  MURMUR_VOLUME,
  SEATED_DROP,
  SEATED_X,
  SIDEWALK_X,
  TALK_CAMERA_OFFSET,
  WINDOW_LOOK_MS,
} from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { MAX_STEP_MS } from '../config/walk';
import { DEL_LINE, DRIVER_LINE, type OpeningLine } from '../data/opening';
import { Car, type DoorFrame } from '../entities/Car';
import { Del, DEL_HALF_WIDTH, DEL_HEIGHT } from '../entities/Del';
import { blendFrames, followFrame, vistaFrame, vistaZoom, type Size } from '../systems/cameraFrame';
import {
  ARRIVAL_MS,
  arrivalDistance,
  BRAKING_START_MS,
  departureDistance,
} from '../systems/carRide';
import type { Point, Rect } from '../systems/collision';
import { lightAt, type LightMap } from '../systems/light';
import { findPoint, readPoints } from '../systems/mapObjects';
import type { DebugOpening } from '../types/debug';
import type { OpeningViewName } from '../ui/openingView';
import { setCanvasDetail } from './canvasSize';
import { readLightMap } from './lightMap';
import { addMapProps } from './mapProps';
import type { OpeningUIScene } from './OpeningUIScene';
import { canvasScale } from './screenCamera';

/** Um trecho do roteiro: recebe os milissegundos de cada quadro e devolve o que sobrou no fim. */
type Script = Generator<undefined, void, number>;

/** Desenho da Del: coluna do eixo e linha logo abaixo dos pés, como em `Del`. */
const DEL_FEET_X = 16;
const DEL_FEET_Y = 55;

/** Meio do carro, para a luz: distância da frente. */
const CAR_MIDDLE = 40;

/**
 * Abertura, sem controle do jogador: o carro chega à Paróquia, a Del desce e anda até o Largo.
 * Termina com ela no ponto em que a WorldScene começa, com a mesma câmera, para a troca não aparecer.
 */
export class OpeningScene extends Phaser.Scene {
  private del!: Del;
  private car!: Car;
  private stop!: Point;
  private start!: Point;
  private lightMap!: LightMap;
  private mapSize!: Size;
  private script!: Script;
  private murmur = { volume: 0 };
  private murmurSound: Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound | Phaser.Sound.NoAudioSound | null = null;

  private frame!: Rect;
  private cameraFrom!: Rect;
  private cameraTarget!: () => Rect;
  private cameraMs = 0;
  private cameraElapsed = 0;

  constructor() {
    super(SCENE_KEYS.opening);
  }

  create(): void {
    const map = this.make.tilemap({ key: LARGO_MAP.key });
    const objectsOf = (name: string): Phaser.Types.Tilemaps.TiledObject[] => {
      const layer = map.getObjectLayer(name);
      if (!layer) {
        throw new Error(`O mapa não tem a camada "${name}".`);
      }
      return layer.objects;
    };
    const { props, points } = LARGO_MAP.objectLayers;
    const mapPoints = readPoints(objectsOf(points));
    const stopPoint = findPoint(mapPoints, LARGO_MAP.carStopPoint);
    this.stop = { x: Math.round(stopPoint.x) - CAR_CURB_OFFSET, y: stopPoint.y };
    this.start = findPoint(mapPoints, LARGO_MAP.startPoint);
    this.mapSize = { width: map.widthInPixels, height: map.heightInPixels };

    this.add.image(0, 0, LARGO_BACKGROUND.key).setOrigin(0);
    this.lightMap = readLightMap(this);
    this.car = new Car(this, this.stop.x, this.stop.y - arrivalDistance(0));
    addMapProps(this, objectsOf(props));
    // Ela já desce na altura do ponto de chegada, então atravessa em linha reta.
    this.del = new Del(this, this.stop.x + DOOR_X, this.start.y).setVisible(false);

    this.cameras.main.setOrigin(0).fadeIn(FADE_IN_MS, 15, 24, 51);
    // Antes do primeiro enquadramento, que depende do tamanho do canvas.
    setCanvasDetail(this.scale, true);
    this.cameraTarget = () => this.arrivalFrame();
    this.cameraMs = 0;
    this.cameraFrom = this.arrivalFrame();
    this.placeCamera(0);

    this.scene.launch(SCENE_KEYS.openingUi);
    this.startMurmur();
    this.script = this.play();
    this.script.next(0);
  }

  override update(): void {
    // O mesmo relógio e o mesmo teto do movimento da Del (BUG-03).
    const elapsedMs = Math.min(this.game.loop.rawDelta, MAX_STEP_MS);
    this.script.next(elapsedMs);
    this.car.setLight(lightAt(this.lightMap, this.car.x, this.car.y - CAR_MIDDLE));
    this.del.setLight(lightAt(this.lightMap, this.del.x, this.del.y));
    this.placeCamera(elapsedMs);
  }

  getState(): DebugOpening {
    const { x, y, direction, isWalking, visible } = this.del;
    return {
      car: { x: this.car.x, y: this.car.y },
      del: visible ? { x, y, direction, isWalking } : null,
      line: this.ui.spokenText,
      view: this.ui.viewName,
      murmurVolume: this.murmur.volume,
      camera: this.frame,
    };
  }

  private get ui(): OpeningUIScene {
    return this.scene.get<OpeningUIScene>(SCENE_KEYS.openingUi);
  }

  /** O roteiro, na ordem em que acontece. */
  private *play(): Script {
    yield* this.arrive();
    yield* this.idle(BEAT_MS);
    this.car.setBraking(false);
    yield* this.talkInCabin();
    yield* this.getOut();
    yield* this.leave();
    this.moveCamera(() => this.delFrame(), CAMERA_FOLLOW_MS);
    this.fadeMurmur(MURMUR_VOLUME.largo, CROSSING_MS);
    yield* this.walkTo(this.start.x);
    this.turnDown();
    this.ui.openBars();
    this.fadeMurmur(0, MURMUR_FADE_MS);
    yield* this.idle(MURMUR_FADE_MS);
    this.scene.stop(SCENE_KEYS.openingUi);
    this.scene.start(SCENE_KEYS.world);
  }

  private *arrive(): Script {
    let isBraking = false;
    for (let elapsed = 0; elapsed < ARRIVAL_MS; ) {
      const ms = yield;
      elapsed += ms;
      this.driveCar(this.stop.y - arrivalDistance(elapsed));
      this.car.runEngine(ms, true);
      if (!isBraking && elapsed >= BRAKING_START_MS) {
        isBraking = true;
        this.car.setBraking(true);
        this.moveCamera(() => this.talkFrame(), CAMERA_CLOSE_IN_MS);
      }
    }
  }

  /** Com a câmera em zoom fracionário, o pixel inteiro do mapa faria o carro tremer (BUG-15). */
  private driveCar(y: number): void {
    this.car.driveTo(this.frame.width === GAME_WIDTH ? Math.round(y) : y);
  }

  /** A conversa, vista de dentro do carro. Antes de responder, a Del olha a praça pela janela. */
  private *talkInCabin(): Script {
    yield* this.cutTo('cabin', MURMUR_VOLUME.cabin);
    yield* this.idle(CABIN_LOOK_MS);
    yield* this.say(DRIVER_LINE);
    yield* this.cutTo('window', MURMUR_VOLUME.window);
    yield* this.idle(WINDOW_LOOK_MS);
    yield* this.cutTo('cabin', MURMUR_VOLUME.answer);
    yield* this.say(DEL_LINE);
    yield* this.idle(CABIN_SMILE_MS);
    yield* this.cutTo(null, MURMUR_VOLUME.street);
    yield* this.idle(BEAT_MS);
  }

  /** Escurece, troca a cena ilustrada (`null` é o mapa) e clareia, com o som de fundo no volume dela. */
  private *cutTo(view: OpeningViewName | null, volume: number): Script {
    this.ui.fadeShade(1);
    this.fadeMurmur(volume, MURMUR_FADE_MS);
    yield* this.idle(CABIN_FADE_MS);
    this.ui.showView(view);
    this.ui.fadeShade(0);
    yield* this.idle(CABIN_FADE_MS);
  }

  private startMurmur(): void {
    this.murmur = { volume: 0 };
    this.murmurSound = this.cache.audio.exists(LARGO_MURMUR.key)
      ? this.sound.add(LARGO_MURMUR.key, { loop: true, volume: 0 })
      : null;
    this.murmurSound?.play();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.murmurSound?.destroy());
  }

  private fadeMurmur(volume: number, duration: number): void {
    this.tweens.add({
      targets: this.murmur,
      volume,
      duration,
      onUpdate: () => this.murmurSound?.setVolume(this.murmur.volume),
    });
  }

  private *say(line: OpeningLine): Script {
    this.ui.say(line);
    yield* this.idle(LINE_MS);
    this.ui.hush();
  }

  private *getOut(): Script {
    for (const door of [1, 2] as const) {
      yield* this.moveDoor(door);
    }
    const { x, y } = this.stop;
    const feetY = this.del.y;
    const rising = this.add
      .image(x, y, DEL_SHEET.key, 0)
      .setDisplayOrigin(DEL_FEET_X, DEL_FEET_Y)
      .setTint(lightAt(this.lightMap, this.del.x, feetY))
      .setDepth(feetY);
    for (let elapsed = 0; elapsed < GET_OUT_MS; elapsed += yield) {
      const share = Phaser.Math.Easing.Sine.InOut(elapsed / GET_OUT_MS);
      const drop = Math.round(SEATED_DROP * (1 - share));
      // Sentada, as pernas ficam dentro do carro: o que passaria do chão é cortado.
      rising
        .setPosition(Math.round(x + SEATED_X + (DOOR_X - SEATED_X) * share), feetY + drop)
        .setCrop(0, 0, DEL_SHEET.frameWidth, DEL_FEET_Y - drop);
    }
    rising.destroy();
    this.del.setVisible(true);
    yield* this.walkTo(x + SIDEWALK_X);
    this.turnDown();
    for (const door of [1, 0] as const) {
      yield* this.moveDoor(door);
    }
    yield* this.idle(BEAT_MS);
  }

  private *moveDoor(frame: DoorFrame): Script {
    this.car.setDoor(frame);
    yield* this.idle(DOOR_FRAME_MS);
  }

  private *leave(): Script {
    for (let elapsed = 0; elapsed < CAR_LEAVING_MS; ) {
      const ms = yield;
      elapsed += ms;
      this.driveCar(this.stop.y + departureDistance(elapsed));
      this.car.runEngine(ms, true);
      this.stand(ms);
    }
  }

  /** Espera com o motor ligado e a Del respirando. */
  private *idle(durationMs: number): Script {
    for (let elapsed = 0; elapsed < durationMs; ) {
      const ms = yield;
      elapsed += ms;
      this.car.runEngine(ms, false);
      this.stand(ms);
    }
  }

  private *walkTo(x: number): Script {
    const { y } = this.del;
    const area = {
      minX: Math.min(x, this.del.x),
      maxX: Math.max(x, this.del.x),
      minY: y,
      maxY: y,
      obstacles: [],
    };
    const direction = x < this.del.x ? 'left' : 'right';
    while (this.del.x !== x) {
      this.del.step(direction, yield, area);
    }
  }

  private stand(elapsedMs: number): void {
    const { x, y } = this.del;
    this.del.step(null, elapsedMs, { minX: x, maxX: x, minY: y, maxY: y, obstacles: [] });
  }

  private turnDown(): void {
    const { x, y } = this.del;
    this.del.step('down', 0, { minX: x, maxX: x, minY: y, maxY: y, obstacles: [] });
  }

  /** Leva a câmera do quadro atual até `target`, que pode estar se mexendo. */
  private moveCamera(target: () => Rect, durationMs: number): void {
    this.cameraFrom = this.frame;
    this.cameraTarget = target;
    this.cameraMs = durationMs;
    this.cameraElapsed = 0;
  }

  private placeCamera(elapsedMs: number): void {
    this.cameraElapsed += elapsedMs;
    const target = this.cameraTarget();
    const progress = this.cameraElapsed / this.cameraMs;
    this.frame = progress < 1 ? blendFrames(this.cameraFrom, target, progress) : target;
    // Só a passagem entre quadros do mesmo tamanho pode cair em fração de pixel sem precisar dela.
    if (this.frame.width === GAME_WIDTH) {
      const { x, y } = this.frame;
      this.frame = { ...this.frame, x: Math.round(x), y: Math.round(y) };
    }
    setCanvasDetail(this.scale, this.frame.width !== GAME_WIDTH);
    this.cameras.main
      .setZoom(this.scale.width / this.frame.width)
      .setScroll(this.frame.x, this.frame.y);
  }

  private arrivalFrame(): Rect {
    const car = { x: this.stop.x, y: this.stop.y - CAR_MIDDLE, width: 1, height: 1 };
    return vistaFrame(ARRIVAL_SUBJECT, car, this.mapSize, vistaZoom(canvasScale(this)), this.scale);
  }

  private talkFrame(): Rect {
    return {
      x: this.stop.x + TALK_CAMERA_OFFSET.x,
      y: this.stop.y + TALK_CAMERA_OFFSET.y,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    };
  }

  /** O mesmo enquadramento da WorldScene. */
  private delFrame(): Rect {
    const { x, y } = this.del;
    const width = DEL_HALF_WIDTH * 2;
    return followFrame(
      { x: x - DEL_HALF_WIDTH, y: y - DEL_HEIGHT, width, height: DEL_HEIGHT },
      this.mapSize,
    );
  }
}
