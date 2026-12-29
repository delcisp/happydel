import Phaser from 'phaser';
import { DEL_SHEET, LARGO_BACKGROUND, LARGO_MAP } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import {
  CAR_CURB_OFFSET,
  DOOR_FRAME_MS,
  DOOR_X,
  DOOR_Y,
  FADE_COLOR,
  FADE_IN_MS,
  GET_OUT_MS,
  LINE_MS,
  SEATED_DROP,
  SEATED_X,
  TALK_CAMERA_OFFSET,
} from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { MAX_STEP_MS } from '../config/walk';
import type { OpeningLine } from '../data/opening';
import { Car, type DoorFrame } from '../entities/Car';
import { Del, DEL_HALF_WIDTH, DEL_HEIGHT } from '../entities/Del';
import type { StallOwner } from '../entities/StallOwner';
import { blendFrames, vistaFrame, vistaZoom, type Size } from '../systems/cameraFrame';
import { departureDistance } from '../systems/carRide';
import type { Point, Rect } from '../systems/collision';
import { lightAt, type LightMap } from '../systems/light';
import { findPoint, findVista, readPoints } from '../systems/mapObjects';
import type { Direction } from '../systems/walk';
import type { DebugCutscene } from '../types/debug';
import { setCanvasDetail } from './canvasSize';
import { readLightMap } from './lightMap';
import { addMapProps } from './mapProps';
import type { OpeningUIScene } from './OpeningUIScene';
import { canvasScale } from './screenCamera';
import { addStallOwners } from './stallOwners';
import { WorldExtras } from './worldExtras';

/** Um trecho do roteiro: recebe os milissegundos de cada quadro e devolve o que sobrou no fim. */
export type Script = Generator<undefined, void, number>;

/** Desenho da Del: coluna do eixo e linha logo abaixo dos pés, como em `Del`. */
const DEL_FEET_X = 16;
const DEL_FEET_Y = 55;

/** Lugar do mapa que representa o Largo nas cenas. */
const LARGO_VISTA = 'monumento';

/** Meio do carro, para a luz: distância da frente. */
const CAR_MIDDLE = 40;

/** Cena sem controle do jogador na Rua 10 de Julho, com o carro e a Del: a abertura e o final. */
export abstract class StreetCutscene extends Phaser.Scene {
  protected del!: Del;
  protected car!: Car;
  private crowd!: WorldExtras;
  private stallOwners!: readonly StallOwner[];
  /** Chão no meio da frente do carro parado. */
  protected stop!: Point;
  /** Onde o jogo começa, na beira do Largo. */
  protected start!: Point;
  protected largoSubject!: Rect;
  private lightMap!: LightMap;
  protected mapSize!: Size;
  private script!: Script;
  private hasStarted = false;

  private frame!: Rect;
  private cameraFrom!: Rect;
  private cameraTarget!: () => Rect;
  private cameraMs = 0;
  private cameraElapsed = 0;

  /** O roteiro, na ordem em que acontece. */
  protected abstract play(): Script;

  /** Coloca o carro e a Del, que estão na parada e atrás da porta, no lugar em que a cena abre. */
  protected abstract placeCast(): void;

  protected abstract firstFrame(): Rect;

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
    this.largoSubject = findVista(objectsOf(vistas), LARGO_VISTA).subject;
    this.mapSize = { width: map.widthInPixels, height: map.heightInPixels };

    this.add.image(0, 0, LARGO_BACKGROUND.key).setOrigin(0);
    this.lightMap = readLightMap(this);
    this.car = new Car(this, this.stop.x, this.stop.y);
    addMapProps(this, objectsOf(props));
    this.crowd = new WorldExtras(this, objectsOf(extras), this.lightMap);
    this.stallOwners = addStallOwners(this, mapPoints, this.lightMap);
    this.del = new Del(this, this.stop.x + DOOR_X, this.stop.y + DOOR_Y);
    this.placeCast();

    this.cameras.main.setOrigin(0).fadeIn(FADE_IN_MS, ...FADE_COLOR);
    // Antes do primeiro enquadramento, que depende do tamanho do canvas.
    setCanvasDetail(this.scale, 'metade');
    this.cameraTarget = () => this.firstFrame();
    this.cameraMs = 0;
    this.cameraFrom = this.firstFrame();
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

  getState(): DebugCutscene {
    const { x, y, direction, isWalking, visible } = this.del;
    return {
      car: { x: this.car.x, y: this.car.y },
      del: visible ? { x, y, direction, isWalking } : null,
      camera: this.frame,
      line: this.ui.spokenText,
      view: this.ui.viewName,
    };
  }

  protected get ui(): OpeningUIScene {
    return this.scene.get<OpeningUIScene>(SCENE_KEYS.openingUi);
  }

  protected *say(line: OpeningLine, durationMs = LINE_MS): Script {
    this.ui.say(line);
    yield* this.idle(durationMs);
    this.ui.hush();
  }

  /** Ela se levanta do banco (`isRising`) ou se senta nele, atrás da porta aberta. */
  protected *moveInSeat(isRising: boolean): Script {
    const { x } = this.stop;
    const feetY = this.del.y;
    this.del.setVisible(false);
    const figure = this.add
      .image(x, feetY, DEL_SHEET.key, 0)
      .setDisplayOrigin(DEL_FEET_X, DEL_FEET_Y)
      .setTint(lightAt(this.lightMap, this.del.x, feetY))
      .setDepth(feetY);
    for (let elapsed = 0; elapsed < GET_OUT_MS; elapsed += yield) {
      const eased = Phaser.Math.Easing.Sine.InOut(elapsed / GET_OUT_MS);
      const share = isRising ? eased : 1 - eased;
      const drop = Math.round(SEATED_DROP * (1 - share));
      // Sentada, as pernas ficam dentro do carro: o que passaria do chão é cortado.
      figure
        .setPosition(Math.round(x + SEATED_X + (DOOR_X - SEATED_X) * share), feetY + drop)
        .setCrop(0, 0, DEL_SHEET.frameWidth, DEL_FEET_Y - drop);
    }
    figure.destroy();
    this.del.setVisible(isRising);
  }

  protected *moveDoor(frame: DoorFrame): Script {
    this.car.setDoor(frame);
    yield* this.idle(DOOR_FRAME_MS);
  }

  /**
   * O carro parte e segue pela rua: o trecho entre dois momentos, contados da partida. Devolve o
   * momento em que parou, um pouco depois de `toMs`, para o trecho seguinte continuar dele.
   */
  protected *leave(fromMs: number, toMs: number): Generator<undefined, number, number> {
    let elapsed = fromMs;
    while (elapsed < toMs) {
      const ms = yield;
      elapsed += ms;
      this.car.driveTo(this.stop.y + departureDistance(elapsed));
      this.car.runEngine(ms, true);
      this.stand(ms);
    }
    return elapsed;
  }

  /** Espera com o motor ligado e a Del respirando. */
  protected *idle(durationMs: number): Script {
    for (let elapsed = 0; elapsed < durationMs; ) {
      const ms = yield;
      elapsed += ms;
      this.car.runEngine(ms, false);
      this.stand(ms);
    }
  }

  /** Anda em linha reta, na horizontal ou na vertical. Não confere colisão: o caminho precisa estar livre. */
  protected *walkTo({ x, y }: Point): Script {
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

  protected turn(direction: Direction): void {
    const { x, y } = this.del;
    this.del.step(direction, 0, { minX: x, maxX: x, minY: y, maxY: y, obstacles: [] });
  }

  /** Leva a câmera do quadro atual até `target`, que pode estar se mexendo. */
  protected moveCamera(target: () => Rect, durationMs: number): void {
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

  /** Vista larga de um lugar do mapa, com `figure` inteira nela. */
  protected wideFrame(subject: Rect, figure: Rect): Rect {
    return vistaFrame(subject, figure, this.mapSize, vistaZoom(canvasScale(this)), this.scale);
  }

  protected carMiddle(): Rect {
    return { x: this.stop.x, y: this.stop.y - CAR_MIDDLE, width: 1, height: 1 };
  }

  /** O carro parado e a calçada da igreja. */
  protected stopFrame(): Rect {
    return {
      x: this.stop.x + TALK_CAMERA_OFFSET.x,
      y: this.stop.y + TALK_CAMERA_OFFSET.y,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    };
  }

  protected delFigure(): Rect {
    const { x, y } = this.del;
    const width = DEL_HALF_WIDTH * 2;
    return { x: x - DEL_HALF_WIDTH, y: y - DEL_HEIGHT, width, height: DEL_HEIGHT };
  }
}
