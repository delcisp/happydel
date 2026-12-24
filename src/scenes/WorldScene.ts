import Phaser from 'phaser';
import { LARGO_BACKGROUND, LARGO_MAP } from '../config/assets';
import { DEBUG_LABELS } from '../config/debug';
import { SCENE_KEYS } from '../config/sceneKeys';
import { Del, DEL_HALF_WIDTH, DEL_HEIGHT } from '../entities/Del';
import {
  blendFrames,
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
import type { Direction, WalkArea } from '../systems/walk';
import type { DebugCamera, DebugExtra, DebugPlayer } from '../types/debug';
import { addMapLabels } from '../ui/mapLabels';
import { setCanvasDetail } from './canvasSize';
import { readLightMap } from './lightMap';
import { addMapProps } from './mapProps';
import { canvasScale } from './screenCamera';
import { WorldBand } from './worldBand';
import { WorldExtras } from './worldExtras';
import { WorldTalk } from './worldTalk';

/** Linhas da sombra abaixo dos pés. */
const SHADOW_BELOW_FEET = 2;

export class WorldScene extends Phaser.Scene {
  private del!: Del;
  /** NPCs e conversas; a UIScene lê daqui o que desenhar. */
  talk!: WorldTalk;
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
  private cameraFrame!: Rect;

  constructor() {
    super(SCENE_KEYS.world);
  }

  create(): void {
    const { key, objectLayers, startPoint, vistas } = LARGO_MAP;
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
    if (DEBUG_LABELS) {
      addMapLabels(this, readPoints(objectsOf(objectLayers.labels)));
    }
    addMapProps(this, objectsOf(objectLayers.props));
    this.del = new Del(this, start.x, start.y);
    this.lightMap = readLightMap(this);
    this.lightDel();
    this.talk = new WorldTalk(this, this.del, points, this.lightMap);
    this.crowd = new WorldExtras(this, objectsOf(objectLayers.extras), this.lightMap);
    this.band = new WorldBand(this, points);
    this.walkArea = {
      // Folga para a figura e a sombra não saírem do mapa.
      minX: DEL_HALF_WIDTH,
      maxX: width - DEL_HALF_WIDTH,
      minY: DEL_HEIGHT + SHADOW_BELOW_FEET,
      maxY: height - SHADOW_BELOW_FEET,
      obstacles: [
        ...readRects(objectsOf(objectLayers.collision)),
        ...[...this.talk.npcs, ...this.crowd.extras].map(({ feetBody }) => feetBody),
      ],
    };

    this.readDirection = createDirectionInput(this);

    this.mapSize = { width, height };
    const vistaObjects = objectsOf(objectLayers.vistas);
    this.vistas = vistas.map((name) => findVista(vistaObjects, name));
    // Se ela já nasce na zona, a tela abre afastada, sem passagem.
    this.checkVista();
    this.vistaProgress = this.isInVista ? 1 : 0;
    this.cameras.main.setOrigin(0);
    this.placeCamera();

    this.scene.launch(SCENE_KEYS.ui);
  }

  override update(): void {
    // O `delta` que o Phaser entrega é suavizado e encolhe abaixo de ~15 quadros/s (BUG-03).
    const { rawDelta } = this.game.loop;
    const isTalking = this.talk.conversation !== null;
    this.del.step(isTalking ? null : this.readDirection(), rawDelta, this.walkArea);
    this.lightDel();
    this.talk.update(rawDelta);
    this.checkVista();
    // Na vista a Del fica no pé da tela, onde a caixa de conversa a cobriria: a câmera se aproxima.
    this.vistaProgress = stepVista(this.vistaProgress, this.isInVista && !isTalking, rawDelta);
    this.placeCamera();
    this.crowd.update(rawDelta, this.del, this.cameraFrame);
    this.band.update();
  }

  private checkVista(): void {
    const entered = this.vistas.find((vista) =>
      isVistaActive(this.isInVista && vista === this.vista, this.del, vista.zone),
    );
    this.isInVista = entered !== undefined;
    this.vista = entered ?? this.vista;
  }

  /** Refeito a cada quadro, então acompanha também o redimensionamento da janela. */
  private placeCamera(): void {
    // O canvas maior custa mais para desenhar, então só existe enquanto a câmera está afastada.
    setCanvasDetail(this.scale, this.vistaProgress > 0);
    const { x, y } = this.del;
    const figure = {
      x: x - DEL_HALF_WIDTH,
      y: y - DEL_HEIGHT,
      width: DEL_HALF_WIDTH * 2,
      height: DEL_HEIGHT,
    };
    const near = followFrame(figure, this.mapSize);
    const zoom = vistaZoom(canvasScale(this));
    this.cameraFrame = this.vista
      ? blendFrames(
          near,
          vistaFrame(this.vista.subject, figure, this.mapSize, zoom, this.scale),
          this.vistaProgress,
        )
      : near;
    this.cameras.main
      .setZoom(this.scale.width / this.cameraFrame.width)
      .setScroll(this.cameraFrame.x, this.cameraFrame.y);
  }

  /** O mapa já vem iluminado; a Del recebe a cor da luz do ponto em que pisa. */
  private lightDel(): void {
    this.del.setLight(lightAt(this.lightMap, this.del.x, this.del.y));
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

  getCameraPosition(): DebugCamera {
    return this.cameraFrame;
  }
}
