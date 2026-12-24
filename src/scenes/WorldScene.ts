import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, TILE_SIZE } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import { Del, DEL_HEIGHT } from '../entities/Del';
import { createDirectionInput } from '../systems/directionInput';
import type { Direction, WalkBounds } from '../systems/walk';
import type { DebugPlayer, DebugPoint } from '../types/debug';

// Área de teste com grade; o mapa da Etapa 4 a substitui.
const TEST_AREA_WIDTH = GAME_WIDTH * 2;
const TEST_AREA_HEIGHT = GAME_HEIGHT * 2;

/** Limites para os pés, com folga para a figura e a sombra não saírem da área. */
const TEST_BOUNDS: WalkBounds = {
  minX: 14,
  maxX: TEST_AREA_WIDTH - 14,
  minY: DEL_HEIGHT + 2,
  maxY: TEST_AREA_HEIGHT - 2,
};

export class WorldScene extends Phaser.Scene {
  private del!: Del;
  private readDirection!: () => Direction | null;

  constructor() {
    super(SCENE_KEYS.world);
  }

  create(): void {
    this.add
      .grid(
        0,
        0,
        TEST_AREA_WIDTH,
        TEST_AREA_HEIGHT,
        TILE_SIZE,
        TILE_SIZE,
        hexToNumber(PALETTE.nightSky),
        1,
        hexToNumber(PALETTE.nightShadow),
        1,
      )
      .setOrigin(0);

    this.del = new Del(this, TEST_AREA_WIDTH / 2, TEST_AREA_HEIGHT / 2);
    this.readDirection = createDirectionInput(this);

    // Centraliza o corpo, não os pés.
    this.cameras.main
      .setBounds(0, 0, TEST_AREA_WIDTH, TEST_AREA_HEIGHT)
      .startFollow(this.del, true, 1, 1, 0, DEL_HEIGHT / 2);

    this.scene.launch(SCENE_KEYS.ui);
  }

  override update(): void {
    // O `delta` que o Phaser entrega é suavizado e encolhe abaixo de ~15 quadros/s (BUG-03).
    this.del.step(this.readDirection(), this.game.loop.rawDelta, TEST_BOUNDS);
  }

  getPlayer(): DebugPlayer {
    const { x, y, direction, isWalking } = this.del;
    return { x, y, direction, isWalking };
  }

  getCameraPosition(): DebugPoint {
    const { x, y } = this.cameras.main.worldView;
    return { x, y };
  }
}
