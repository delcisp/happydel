import Phaser from 'phaser';
import { SPRITE_SHEETS, type SpriteSheetAsset } from '../config/assets';
import { DEBUG_FORCE_ASSET_ERROR } from '../config/debug';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';

const REQUESTED_SHEETS: readonly SpriteSheetAsset[] = DEBUG_FORCE_ASSET_ERROR
  ? [
      ...SPRITE_SHEETS,
      { key: 'debug-missing', path: 'assets/debug-missing.png', frameWidth: 1, frameHeight: 1 },
    ]
  : SPRITE_SHEETS;

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.preload);
  }

  preload(): void {
    for (const { key, path, frameWidth, frameHeight } of REQUESTED_SHEETS) {
      this.load.spritesheet(key, path, { frameWidth, frameHeight });
    }
  }

  create(): void {
    // Confere as texturas em vez de ouvir `loaderror`: esse evento não dispara quando o servidor
    // responde 200 com algo que não é imagem (o `vite preview` devolve index.html, por exemplo).
    const failedPaths = REQUESTED_SHEETS.filter(({ key }) => !this.textures.exists(key)).map(
      ({ path }) => path,
    );
    if (failedPaths.length > 0) {
      this.showLoadError(failedPaths);
      return;
    }
    this.scene.start(SCENE_KEYS.title);
  }

  private showLoadError(failedPaths: readonly string[]): void {
    const message = [
      'Não foi possível carregar o jogo.',
      'Verifique a conexão e recarregue a página.',
      '',
      `Arquivo com erro: ${failedPaths.join(', ')}`,
    ];
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, message, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: PALETTE.whiteLight,
        align: 'center',
        wordWrap: { width: GAME_WIDTH - 32, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
  }
}
