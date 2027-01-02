import Phaser from 'phaser';
import { DOME_GLOW, LARGO_BACKGROUND, LARGO_MAP } from '../config/assets';
import { DOME_FADE_MS, DOME_LIGHT } from '../config/call';
import { CLOSE_VISTAS } from '../config/camera';
import { DEBUG_LABELS, DEBUG_START_AT } from '../config/debug';
import { LEAVE_FADE_MS, STREET_X } from '../config/ending';
import { FADE_COLOR } from '../config/opening';
import { HELPER_RANGE } from '../config/photo';
import { SCENE_KEYS } from '../config/sceneKeys';
import { VIEW_LISTENER } from '../config/telescope';
import { DOME_PAGE, SHOW_CALL, THEATRE_GROUNDS } from '../data/audio';
import { VENDOR_CALLS } from '../data/calls';
import type { MissionEvent, MissionStep } from '../data/missions';
import { Del, DEL_HALF_WIDTH, DEL_HEIGHT } from '../entities/Del';
import type { Npc } from '../entities/Npc';
import type { StallOwner } from '../entities/StallOwner';
import { Violinist } from '../entities/Violinist';
import { NO_CALLS, stepCalls, type Call, type Caller, type CallState } from '../systems/calls';
import {
  blendFrames,
  closeVistaZoom,
  followFrame,
  isVistaActive,
  stepVista,
  vistaFrame,
  vistaZoom,
  type Size,
  type Vista,
} from '../systems/cameraFrame';
import type { Rect } from '../systems/collision';
import { createDirectionInput } from '../systems/directionInput';
import { lightAt, type LightMap } from '../systems/light';
import { findPoint, findVista, readPoints, readRects } from '../systems/mapObjects';
import {
  advance,
  currentStep,
  FIRST_STEP,
  stateAt,
  tickMissions,
  type MissionState,
} from '../systems/missions';
import { postcardShot, type PostcardShot } from '../systems/postcard';
import { isWithinReach, type Listener } from '../systems/soundMix';
import type { Direction, WalkArea } from '../systems/walk';
import type { DebugCamera, DebugExtra, DebugPlayer } from '../types/debug';
import { addMapLabels } from '../ui/mapLabels';
import { setCanvasDetail } from './canvasSize';
import { readLightMap } from './lightMap';
import { addMapProps, revealBehindProps, type MapProp } from './mapProps';
import { canvasScale } from './screenCamera';
import { addStallOwners } from './stallOwners';
import { WorldBand } from './worldBand';
import { WorldCall } from './worldCall';
import { WorldExtras } from './worldExtras';
import { WorldMonument } from './worldMonument';
import { WorldPhoto } from './worldPhoto';
import { WorldTalk } from './worldTalk';
import { WorldTelescope } from './worldTelescope';

/** Linhas da sombra abaixo dos pés. */
const SHADOW_BELOW_FEET = 2;

export class WorldScene extends Phaser.Scene {
  private del!: Del;
  /** NPCs e conversas; a UIScene lê daqui o que desenhar. */
  talk!: WorldTalk;
  telescope!: WorldTelescope;
  call!: WorldCall;
  monument!: WorldMonument;
  photo!: WorldPhoto;
  private violinist!: Violinist;
  private stallOwners!: readonly StallOwner[];
  private callers!: readonly Caller[];
  private calls: CallState = NO_CALLS;
  private missionState: MissionState = FIRST_STEP;
  private isShowCalled = false;
  private dome!: Phaser.GameObjects.Image;
  /** Não apaga mais, nem se a Del sair da conversa. */
  private hasDomeLit = false;
  private props!: readonly MapProp[];
  private crowd!: WorldExtras;
  private band!: WorldBand;
  private readDirection!: () => Direction | null;
  private walkArea!: WalkArea;
  private lightMap!: LightMap;
  private mapSize!: Size;
  private vistas!: readonly Vista[];
  /** A última em que a Del entrou; continua valendo enquanto a câmera volta. */
  private vista: Vista | undefined;
  private isInVista = false;
  /** 0 é a câmera normal e 1, a vista. */
  private vistaProgress = 0;
  /** 1 enquanto alguém conta uma história: a vista não precisa mostrar a Del, que a caixa cobre. */
  private storyProgress = 0;
  private cameraFrame!: Rect;
  /** A tela está escurecendo para o final. */
  private isLeaving = false;

  constructor() {
    super(SCENE_KEYS.world);
  }

  create(): void {
    const { key, objectLayers, startPoint, telescopePoint, violinistPoint, crowdPoint, photoPoint, photoCameraPoint, vistas } = LARGO_MAP;
    const map = this.make.tilemap({ key });
    const objectsOf = (name: string): Phaser.Types.Tilemaps.TiledObject[] => {
      const layer = map.getObjectLayer(name);
      if (!layer) {
        throw new Error(`O mapa não tem a camada "${name}".`);
      }
      return layer.objects;
    };
    const { widthInPixels: width, heightInPixels: height } = map;

    const points = readPoints(objectsOf(objectLayers.points));
    const start = findPoint(points, startPoint);

    // O fundo fica embaixo de tudo. A Del e os objetos têm como profundidade a linha do chão em que
    // se apoiam, então quem está mais embaixo na tela cobre quem está atrás.
    this.add.image(0, 0, LARGO_BACKGROUND.key).setOrigin(0);
    this.dome = this.add
      .image(DOME_LIGHT.x, DOME_LIGHT.y, DOME_GLOW.key)
      .setOrigin(0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0);
    if (DEBUG_LABELS) {
      addMapLabels(this, readPoints(objectsOf(objectLayers.labels)));
    }
    this.props = addMapProps(this, objectsOf(objectLayers.props));
    this.del = new Del(this, start.x, start.y);
    this.lightMap = readLightMap(this);
    this.lightDel();
    this.missionState = DEBUG_START_AT ? stateAt(DEBUG_START_AT) : FIRST_STEP;
    this.isShowCalled = false;
    this.hasDomeLit = DEBUG_START_AT !== null;
    this.isLeaving = false;
    const record = (event: MissionEvent): void => {
      this.missionState = advance(this.missionState, event);
    };
    this.telescope = new WorldTelescope(this.del, findPoint(points, telescopePoint), () =>
      record('olhou o telescópio'),
    );
    this.crowd = new WorldExtras(this, objectsOf(objectLayers.extras), this.lightMap);
    const crowdPlace = findPoint(points, crowdPoint);
    this.call = new WorldCall(
      this,
      this.del,
      this.crowd,
      crowdPlace,
      () => this.missions.step?.doneBy ?? null,
      record,
      () => {
        const arrived = this.crowd.fill(crowdPlace).map(({ feetBody }) => feetBody);
        const { obstacles } = this.walkArea;
        this.walkArea = { ...this.walkArea, obstacles: [...obstacles, ...arrived] };
      },
    );
    this.monument = new WorldMonument(
      this,
      this.del,
      points,
      () => this.missions.step?.doneBy === 'acendeu os barcos',
      () => record('acendeu os barcos'),
    );
    const cameraPlace = findPoint(points, photoCameraPoint);
    this.photo = new WorldPhoto(
      this,
      this.del,
      findPoint(points, photoPoint),
      cameraPlace,
      this.crowd.standingNear(cameraPlace, HELPER_RANGE),
      () => this.missions.step?.doneBy ?? null,
      record,
    );
    this.talk = new WorldTalk(
      this,
      this.del,
      points,
      this.lightMap,
      this.telescope,
      this.call,
      this.monument,
      this.photo,
      (id) => record(`ouviu ${id}`),
    );
    this.band = new WorldBand(this, points);
    this.violinist = new Violinist(this, findPoint(points, violinistPoint));
    this.violinist.setLight(lightAt(this.lightMap, this.violinist.x, this.violinist.y));
    this.stallOwners = addStallOwners(this, points, this.lightMap);
    this.callers = VENDOR_CALLS.map(({ point, lines }) => {
      const { x, y } = findPoint(points, point);
      return { x: Math.round(x), y: Math.round(y), lines };
    });
    this.calls = NO_CALLS;
    this.walkArea = {
      // Folga para a figura e a sombra não saírem do mapa.
      minX: DEL_HALF_WIDTH,
      maxX: width - DEL_HALF_WIDTH,
      minY: DEL_HEIGHT + SHADOW_BELOW_FEET,
      maxY: height - SHADOW_BELOW_FEET,
      obstacles: [
        ...readRects(objectsOf(objectLayers.collision)),
        ...[...this.talk.npcs, ...this.crowd.extras, this.violinist].map(({ feetBody }) => feetBody),
      ],
    };

    this.readDirection = createDirectionInput(this);

    this.mapSize = { width, height };
    const vistaObjects = objectsOf(objectLayers.vistas);
    this.vistas = vistas.map((name) => findVista(vistaObjects, name));
    // Se ela já nasce na zona, a tela abre afastada, sem passagem.
    this.vista = undefined;
    this.isInVista = false;
    this.storyProgress = 0;
    this.checkVista();
    this.vistaProgress = this.isInVista ? 1 : 0;
    this.cameras.main.setOrigin(0);
    this.placeCamera();

    this.scene.launch(SCENE_KEYS.ui);
  }

  override update(): void {
    // O `delta` que o Phaser entrega é suavizado e encolhe abaixo de ~15 quadros/s (BUG-03).
    const { rawDelta } = this.game.loop;
    if (this.isLeaving) {
      this.del.step(null, rawDelta, this.walkArea);
      this.animateLargo(rawDelta);
      return;
    }
    const isTalking = this.talk.conversation !== null;
    this.del.step(isTalking || this.isOccupied ? null : this.readDirection(), rawDelta, this.walkArea);
    this.lightDel();
    this.talk.update(rawDelta, this.cameraFrame);
    this.checkVista();
    // Na vista a Del fica no pé da tela, onde a caixa de conversa a cobriria: a câmera se aproxima.
    const isClose = (isTalking && !this.storyteller) || this.photo.isInSquare;
    this.vistaProgress = stepVista(this.vistaProgress, this.isInVista && !isClose, rawDelta);
    this.storyProgress = stepVista(this.storyProgress, this.storyteller !== undefined, rawDelta);
    this.placeCamera();
    revealBehindProps(this.props, this.delFigure(), rawDelta);
    this.animateLargo(rawDelta);
    this.checkShowCall();
    this.lightDome(rawDelta);
    const isQuiet = this.talk.conversation !== null || this.isOccupied;
    // O aviso de missão cumprida fica escondido enquanto isso: o tempo dele espera.
    if (!isQuiet) {
      this.missionState = tickMissions(this.missionState, rawDelta);
      this.checkEnding();
    }
    this.calls = stepCalls(this.calls, this.del, this.cameraFrame, this.callers, isQuiet, rawDelta);
  }

  /** O telescópio, a foto ou a saída para o final: a Del não anda e a tela fica sem avisos. */
  get isOccupied(): boolean {
    return this.telescope.isBusy || this.photo.isBusy || this.isLeaving;
  }

  /** Quem está no Largo não para, nem enquanto a tela escurece. */
  private animateLargo(elapsedMs: number): void {
    this.crowd.update(elapsedMs, this.del, this.cameraFrame);
    this.band.update();
    this.violinist.play();
    this.stallOwners.forEach((owner) => owner.breathe(this.time.now));
  }

  /** Com as missões feitas e o último aviso lido, pisar na rua abre o final. */
  private checkEnding(): void {
    const { step, completed } = this.missions;
    if (step?.doneBy !== 'voltou para a rua' || completed !== null || this.del.x < STREET_X) {
      return;
    }
    this.isLeaving = true;
    this.scene.stop(SCENE_KEYS.ui);
    this.cameras.main
      .fadeOut(LEAVE_FADE_MS, ...FADE_COLOR)
      .once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
        this.scene.start(SCENE_KEYS.ending),
      );
  }

  /** Chamada de dono de barraca na tela agora. */
  get currentCall(): (Omit<Call, 'caller'> & { readonly caller: Caller }) | null {
    const { current } = this.calls;
    const caller = current && this.callers[current.caller];
    return current && caller ? { ...current, caller } : null;
  }

  /** Passo atual e, por um instante, a missão que acabou de terminar. */
  get missions(): {
    readonly step: MissionStep | null;
    /** A dica do passo, com a conta de quem já foi chamado. */
    readonly hint: string | null;
    readonly completed: string | null;
  } {
    const step = currentStep(this.missionState);
    const count =
      step?.doneBy === 'chamou o povo' ? ` (${this.call.calledCount}/${this.call.guestCount})` : '';
    return {
      step,
      hint: step && `${step.hint}${count}`,
      completed: this.missionState.completed,
    };
  }

  /** O que o postal mostra: o mapa como está agora, sem a interface. */
  takePicture(): PostcardShot & { readonly objects: readonly Phaser.GameObjects.GameObject[] } {
    const shot = postcardShot(this.cameraFrame, this.delFigure(), this.mapSize);
    // A foto pode mostrar mais que a tela, e quem estava fora dela não era desenhado.
    this.crowd.update(0, this.del, shot.frame);
    this.children.depthSort();
    const objects = this.children.list.filter((object) => object.willRender(this.cameras.main));
    return { ...shot, objects };
  }

  /** Quem conta uma história, a partir da segunda fala: a câmera mostra o lugar em que ele está. */
  private get storyteller(): Npc | undefined {
    const { conversation, npcs } = this.talk;
    return conversation && conversation.page > 0
      ? npcs.find(({ id }) => id === conversation.id)
      : undefined;
  }

  /** Da fala do Marcos sobre a praça até a Del sair de perto do Teatro, o show se ouve mais que o violino. */
  private checkShowCall(): void {
    const { conversation } = this.talk;
    if (conversation?.id === SHOW_CALL.npc) {
      this.isShowCalled = conversation.page >= SHOW_CALL.page;
    } else if (!isWithinReach(THEATRE_GROUNDS, this.del)) {
      this.isShowCalled = false;
    }
  }

  get isDomeLit(): boolean {
    return this.hasDomeLit;
  }

  /** A cúpula acende na fala em que o Marcos a mostra e fica acesa. */
  private lightDome(elapsedMs: number): void {
    const { conversation } = this.talk;
    this.hasDomeLit ||= conversation?.id === SHOW_CALL.npc && conversation.page >= DOME_PAGE;
    this.dome.setAlpha(Math.min(1, this.dome.alpha + (this.hasDomeLit ? elapsedMs / DOME_FADE_MS : 0)));
  }

  private checkVista(): void {
    const viewer = this.storyteller ?? this.del;
    const entered = this.vistas.find((vista) =>
      isVistaActive(this.isInVista && vista === this.vista, viewer, vista.zone),
    );
    this.isInVista = entered !== undefined;
    this.vista = entered ?? this.vista;
  }

  /** Refeito a cada quadro, então acompanha também o redimensionamento da janela. */
  private placeCamera(): void {
    // O canvas maior custa mais para desenhar, então só existe enquanto a câmera está afastada.
    const isClose = this.vista !== undefined && CLOSE_VISTAS.includes(this.vista.name);
    setCanvasDetail(this.scale, this.vistaProgress === 0 ? 'jogo' : isClose ? 'janela' : 'metade');
    const figure = this.delFigure();
    const near = followFrame(figure, this.mapSize);
    const zoom = (isClose ? closeVistaZoom : vistaZoom)(canvasScale(this));
    if (this.vista) {
      const { subject } = this.vista;
      const show = (shown: Rect): Rect => vistaFrame(subject, shown, this.mapSize, zoom, this.scale);
      const far = blendFrames(show(figure), show(subject), this.storyProgress);
      this.cameraFrame = blendFrames(near, far, this.vistaProgress);
    } else {
      this.cameraFrame = near;
    }
    this.cameras.main
      .setZoom(this.scale.width / this.cameraFrame.width)
      .setScroll(this.cameraFrame.x, this.cameraFrame.y);
  }

  private delFigure(): Rect {
    const { x, y } = this.del;
    const width = DEL_HALF_WIDTH * 2;
    return { x: x - DEL_HALF_WIDTH, y: y - DEL_HEIGHT, width, height: DEL_HEIGHT };
  }

  /** O mapa já vem iluminado; a Del recebe a cor da luz do ponto em que pisa. */
  private lightDel(): void {
    this.del.setLight(lightAt(this.lightMap, this.del.x, this.del.y));
  }

  /** De onde se ouvem os sons do Largo. */
  get listener(): Listener {
    const { x, y } = this.telescope.isOpen ? VIEW_LISTENER : this.del;
    const isCrowded = this.missions.step?.doneBy === 'falou com o público';
    return { x, y, place: 'largo', isShowCalled: this.isShowCalled, isCrowded };
  }

  getPlayer(): DebugPlayer {
    const { x, y, direction, isWalking } = this.del;
    return { x, y, direction, isWalking };
  }

  getPlayerLight(): number {
    return this.del.light;
  }

  getExtras(): DebugExtra[] {
    return this.crowd.extras.map(({ x, y, frameIndex: frame, visible: isVisible, light }) => ({
      x,
      y,
      frame,
      isVisible,
      light,
    }));
  }

  getViolinist(): DebugExtra {
    const { x, y, frameIndex: frame, visible: isVisible, light } = this.violinist;
    return { x, y, frame, isVisible, light };
  }

  getCameraPosition(): DebugCamera {
    return this.cameraFrame;
  }
}
