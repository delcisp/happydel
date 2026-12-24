import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, TILE_SIZE } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { DebugPoint } from '../types/debug';

// TESTE DA ETAPA 2: valores só da tela técnica, sem relação com o mapa ou com a Del.
const TEST_AREA_WIDTH = GAME_WIDTH * 2;
const TEST_AREA_HEIGHT = GAME_HEIGHT * 2;
const TEST_MARKER_SIZE = TILE_SIZE;
const TEST_MARKER_SPEED = 96;

interface TestDirection {
  readonly keys: readonly Phaser.Input.Keyboard.Key[];
  readonly x: number;
  readonly y: number;
}

/**
 * TESTE DA ETAPA 2: tela técnica que prova teclado e câmera.
 * O movimento da Del (Etapa 3) e o mapa (Etapa 4) substituem este conteúdo.
 */
export class WorldScene extends Phaser.Scene {
  private marker!: Phaser.GameObjects.Rectangle;
  private directions: readonly TestDirection[] = [];
  /** Posição com fração; o marcador é desenhado no pixel inteiro mais próximo. */
  private readonly position = new Phaser.Math.Vector2();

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

    this.position.set(TEST_AREA_WIDTH / 2, TEST_AREA_HEIGHT / 2);
    this.marker = this.add.rectangle(
      this.position.x,
      this.position.y,
      TEST_MARKER_SIZE,
      TEST_MARKER_SIZE,
      hexToNumber(PALETTE.stoneLight),
    );

    this.directions = this.createTestDirections();

    this.cameras.main
      .setBounds(0, 0, TEST_AREA_WIDTH, TEST_AREA_HEIGHT)
      .startFollow(this.marker, true);

    this.scene.launch(SCENE_KEYS.ui);
  }

  override update(_time: number, delta: number): void {
    const direction = this.getPressedDirection();
    if (!direction) {
      return;
    }

    const distance = (TEST_MARKER_SPEED * delta) / 1000;
    const margin = TEST_MARKER_SIZE / 2;
    this.position.set(
      Phaser.Math.Clamp(
        this.position.x + direction.x * distance,
        margin,
        TEST_AREA_WIDTH - margin,
      ),
      Phaser.Math.Clamp(
        this.position.y + direction.y * distance,
        margin,
        TEST_AREA_HEIGHT - margin,
      ),
    );
    this.marker.setPosition(Math.round(this.position.x), Math.round(this.position.y));
  }

  getMarkerPosition(): DebugPoint {
    return { x: this.marker.x, y: this.marker.y };
  }

  getCameraPosition(): DebugPoint {
    const { x, y } = this.cameras.main.worldView;
    return { x, y };
  }

  private createTestDirections(): readonly TestDirection[] {
    const { keyboard } = this.input;
    if (!keyboard) {
      return [];
    }
    // O macOS não avisa quando uma letra é solta com Command apertado; sem isto ela ficaria presa.
    keyboard.on('keyup', (event: KeyboardEvent) => {
      if (event.key === 'Meta') {
        keyboard.resetKeys();
      }
    });

    const { KeyCodes } = Phaser.Input.Keyboard;
    return [
      { keys: [keyboard.addKey(KeyCodes.LEFT), keyboard.addKey(KeyCodes.A)], x: -1, y: 0 },
      { keys: [keyboard.addKey(KeyCodes.RIGHT), keyboard.addKey(KeyCodes.D)], x: 1, y: 0 },
      { keys: [keyboard.addKey(KeyCodes.UP), keyboard.addKey(KeyCodes.W)], x: 0, y: -1 },
      { keys: [keyboard.addKey(KeyCodes.DOWN), keyboard.addKey(KeyCodes.S)], x: 0, y: 1 },
    ];
  }

  /** Uma direção por vez: vale a última tecla apertada, então nunca há diagonal. */
  private getPressedDirection(): TestDirection | null {
    let latest: TestDirection | null = null;
    let latestTime = -1;
    for (const direction of this.directions) {
      for (const key of direction.keys) {
        if (key.isDown && key.timeDown > latestTime) {
          latest = direction;
          latestTime = key.timeDown;
        }
      }
    }
    return latest;
  }
}
