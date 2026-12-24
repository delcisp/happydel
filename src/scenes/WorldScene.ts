import Phaser from 'phaser';
import { LARGO_BACKGROUND, LARGO_MAP } from '../config/assets';
import { DEBUG_LABELS } from '../config/debug';
import { SCENE_KEYS } from '../config/sceneKeys';
import { Del, DEL_HALF_WIDTH, DEL_HEIGHT } from '../entities/Del';
import { createDirectionInput } from '../systems/directionInput';
import { lightAt, type LightMap } from '../systems/light';
import { findPoint, readPoints, readRects } from '../systems/mapObjects';
import type { Direction, WalkArea } from '../systems/walk';
import type { DebugPlayer, DebugPoint } from '../types/debug';
import { addMapLabels } from '../ui/mapLabels';
import { readLightMap } from './lightMap';
import { addMapProps } from './mapProps';

/** Linhas da sombra abaixo dos pés. */
const SHADOW_BELOW_FEET = 2;

export class WorldScene extends Phaser.Scene {
  private del!: Del;
  private readDirection!: () => Direction | null;
  private walkArea!: WalkArea;
  private lightMap!: LightMap;

  constructor() {
    super(SCENE_KEYS.world);
  }

  create(): void {
    const { key, objectLayers, startPoint } = LARGO_MAP;
    const map = this.make.tilemap({ key });
    const objectsOf = (name: string): Phaser.Types.Tilemaps.TiledObject[] => {
      const layer = map.getObjectLayer(name);
      if (!layer) {
        throw new Error(`O mapa não tem a camada "${name}".`);
      }
      return layer.objects;
    };
    const { widthInPixels: width, heightInPixels: height } = map;

    this.walkArea = {
      // Folga para a figura e a sombra não saírem do mapa.
      minX: DEL_HALF_WIDTH,
      maxX: width - DEL_HALF_WIDTH,
      minY: DEL_HEIGHT + SHADOW_BELOW_FEET,
      maxY: height - SHADOW_BELOW_FEET,
      obstacles: readRects(objectsOf(objectLayers.collision)),
    };
    const start = findPoint(readPoints(objectsOf(objectLayers.points)), startPoint);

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

    this.readDirection = createDirectionInput(this);

    // Centraliza o corpo, não os pés.
    this.cameras.main
      .setBounds(0, 0, width, height)
      .startFollow(this.del, true, 1, 1, 0, DEL_HEIGHT / 2);

    this.scene.launch(SCENE_KEYS.ui);
  }

  override update(): void {
    // O `delta` que o Phaser entrega é suavizado e encolhe abaixo de ~15 quadros/s (BUG-03).
    this.del.step(this.readDirection(), this.game.loop.rawDelta, this.walkArea);
    this.lightDel();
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

  getCameraPosition(): DebugPoint {
    const { x, y } = this.cameras.main.worldView;
    return { x, y };
  }
}
