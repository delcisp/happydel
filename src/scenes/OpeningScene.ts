import Phaser from 'phaser';
import { DEL_SHEET, LARGO_BACKGROUND, LARGO_MAP } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import {
  ARRIVAL_SUBJECT,
  BEAT_MS,
  CAMERA_FOLLOW_MS,
  CAR_ARRIVAL_MS,
  CAR_CURB_OFFSET,
  CAR_GONE_DISTANCE,
  CAR_LEAVING_MS,
  DISSOLVE_MS,
  DOOR_FRAME_MS,
  DOOR_X,
  DOOR_Y,
  FADE_IN_MS,
  GET_OUT_MS,
  LETTERBOX_MS,
  LINE_MS,
  REVEAL_HOLD_MS,
  REVEAL_MOVE_MS,
  RIDE_MS,
  SEATED_DROP,
  SEATED_X,
  SIDEWALK_X,
  SILENCE_MS,
  TALK_CAMERA_OFFSET,
  WALK_TURN_X,
  WINDOW_LOOK_MS,
} from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { MAX_STEP_MS } from '../config/walk';
import { DEL_LINE, DRIVER_LINE, type OpeningLine } from '../data/opening';
import { Car, type DoorFrame } from '../entities/Car';
import { Del, DEL_HALF_WIDTH, DEL_HEIGHT } from '../entities/Del';
import type { StallOwner } from '../entities/StallOwner';
import { blendFrames, followFrame, vistaFrame, vistaZoom, type Size } from '../systems/cameraFrame';
import { arrivalDistance, departureDistance } from '../systems/carRide';
import type { Point, Rect } from '../systems/collision';
import { lightAt, type LightMap } from '../systems/light';
import { findPoint, findVista, readPoints } from '../systems/mapObjects';
import type { Listener } from '../systems/soundMix';
import type { Direction } from '../systems/walk';
import type { DebugOpening } from '../types/debug';
import { setCanvasDetail } from './canvasSize';
import { readLightMap } from './lightMap';
import { addMapProps } from './mapProps';
import type { OpeningUIScene } from './OpeningUIScene';
import { canvasScale } from './screenCamera';
import { addStallOwners } from './stallOwners';
import { WorldExtras } from './worldExtras';

/** Um trecho do roteiro: recebe os milissegundos de cada quadro e devolve o que sobrou no fim. */
type Script = Generator<undefined, void, number>;

/** Desenho da Del: coluna do eixo e linha logo abaixo dos pés, como em `Del`. */
const DEL_FEET_X = 16;
const DEL_FEET_Y = 55;

/** Lugar do mapa que a câmera mostra no fim, junto com a Del. */
const REVEAL_VISTA = 'monumento';

/** Meio do carro, para a luz: distância da frente. */
const CAR_MIDDLE = 40;

/**
 * Abertura, sem controle do jogador: o carro chega à Paróquia, a Del desce e anda até o Largo,
 * e a câmera mostra a praça.
 * Termina com ela no ponto em que a WorldScene começa, com a mesma câmera, para a troca não aparecer.
 */
export class OpeningScene extends Phaser.Scene {
  private del!: Del;
  private car!: Car;
  private crowd!: WorldExtras;
  private stallOwners!: readonly StallOwner[];
  private stop!: Point;
  private start!: Point;
  private revealSubject!: Rect;
  private lightMap!: LightMap;
  private mapSize!: Size;
  private script!: Script;
  private hasStarted = false;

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
    const { props, points, extras, vistas } = LARGO_MAP.objectLayers;
    const mapPoints = readPoints(objectsOf(points));
    const stopPoint = findPoint(mapPoints, LARGO_MAP.carStopPoint);
    this.stop = { x: Math.round(stopPoint.x) - CAR_CURB_OFFSET, y: stopPoint.y };
    this.start = findPoint(mapPoints, LARGO_MAP.startPoint);
    this.revealSubject = findVista(objectsOf(vistas), REVEAL_VISTA).subject;
    this.mapSize = { width: map.widthInPixels, height: map.heightInPixels };

    this.add.image(0, 0, LARGO_BACKGROUND.key).setOrigin(0);
    this.lightMap = readLightMap(this);
    this.car = new Car(this, this.stop.x, this.stop.y - arrivalDistance(0));
    addMapProps(this, objectsOf(props));
    this.crowd = new WorldExtras(this, objectsOf(extras), this.lightMap);
    this.stallOwners = addStallOwners(this, mapPoints, this.lightMap);
    this.del = new Del(this, this.stop.x + DOOR_X, this.stop.y + DOOR_Y).setVisible(false);

    this.cameras.main.setOrigin(0).fadeIn(FADE_IN_MS, 15, 24, 51);
    // Antes do primeiro enquadramento, que depende do tamanho do canvas.
    setCanvasDetail(this.scale, 'metade');
    this.cameraTarget = () => this.arrivalFrame();
    this.cameraMs = 0;
    this.cameraFrom = this.arrivalFrame();
    this.placeCamera(0);

    this.scene.launch(SCENE_KEYS.openingUi);
    this.hasStarted = false;
    this.script = this.play();
    this.script.next(0);
  }

  override update(): void {
    // O mesmo relógio e o mesmo teto do movimento da Del (BUG-03).
    // O primeiro quadro traz o tempo gasto para montar a cena, que ninguém viu passar.
    const elapsedMs = this.hasStarted ? Math.min(this.game.loop.rawDelta, MAX_STEP_MS) : 0;
    this.hasStarted = true;
    this.script.next(elapsedMs);
    this.car.setLight(lightAt(this.lightMap, this.car.x, this.car.y - CAR_MIDDLE));
    this.del.setLight(lightAt(this.lightMap, this.del.x, this.del.y));
    this.placeCamera(elapsedMs);
    this.crowd.update(elapsedMs, this.del, this.frame);
    this.stallOwners.forEach((owner) => owner.breathe(this.time.now));
  }

  /** De onde se ouvem os sons: o carro até a Del descer, e depois ela. */
  get listener(): Listener {
    const { x, y } = this.del.visible ? this.del : this.car;
    const { viewName } = this.ui;
    return { x, y, place: viewName === null ? 'largo' : viewName === 'window' ? 'janela' : 'carro' };
  }

  getState(): DebugOpening {
    const { x, y, direction, isWalking, visible } = this.del;
    return {
      car: { x: this.car.x, y: this.car.y },
      del: visible ? { x, y, direction, isWalking } : null,
      line: this.ui.spokenText,
      view: this.ui.viewName,
      camera: this.frame,
    };
  }

  private get ui(): OpeningUIScene {
    return this.scene.get<OpeningUIScene>(SCENE_KEYS.openingUi);
  }

  /** O roteiro, na ordem em que acontece. */
  private *play(): Script {
    yield* this.drive(0, CAR_ARRIVAL_MS);
    this.ui.dissolveTo('ride');
    yield* this.drive(CAR_ARRIVAL_MS, CAR_ARRIVAL_MS + DISSOLVE_MS);
    yield* this.talk();
    yield* this.getOut();
    yield* this.leave();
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
    this.moveCamera(() => this.talkFrame(), 0);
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
    this.turnDown();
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
    const { x } = this.stop;
    const feetY = this.del.y;
    const rising = this.add
      .image(x, feetY, DEL_SHEET.key, 0)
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
    yield* this.walkTo({ x: x + SIDEWALK_X, y: feetY });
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
      this.car.driveTo(this.stop.y + departureDistance(elapsed));
      this.car.runEngine(ms, true);
      this.stand(ms);
    }
    this.car.driveTo(this.stop.y + CAR_GONE_DISTANCE);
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

  /** Anda em linha reta, na horizontal ou na vertical. Não confere colisão: o caminho precisa estar livre. */
  private *walkTo({ x, y }: Point): Script {
    const area = {
      minX: Math.min(x, this.del.x),
      maxX: Math.max(x, this.del.x),
      minY: Math.min(y, this.del.y),
      maxY: Math.max(y, this.del.y),
      obstacles: [],
    };
    const direction = this.directionTo(x, y);
    while (this.del.x !== x || this.del.y !== y) {
      this.del.step(direction, yield, area);
    }
    // Encosta no ponto exato a fração de pixel que sobrou, para o próximo quadro já ser o de parada.
    this.stand(0);
  }

  private directionTo(x: number, y: number): Direction {
    if (y !== this.del.y) {
      return y < this.del.y ? 'up' : 'down';
    }
    return x < this.del.x ? 'left' : 'right';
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
    setCanvasDetail(this.scale, this.frame.width === GAME_WIDTH ? 'jogo' : 'metade');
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
    return followFrame(this.delFigure(), this.mapSize);
  }

  private revealFrame(): Rect {
    const zoom = vistaZoom(canvasScale(this));
    return vistaFrame(this.revealSubject, this.delFigure(), this.mapSize, zoom, this.scale);
  }

  private delFigure(): Rect {
    const { x, y } = this.del;
    const width = DEL_HALF_WIDTH * 2;
    return { x: x - DEL_HALF_WIDTH, y: y - DEL_HEIGHT, width, height: DEL_HEIGHT };
  }
}
