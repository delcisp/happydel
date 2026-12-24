import Phaser from 'phaser';
import { IMAGE_ASSETS, type ImageAsset } from '../config/assets';
import { DEBUG_FORCE_ASSET_ERROR } from '../config/debug';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';

const REQUESTED_IMAGES: readonly ImageAsset[] = DEBUG_FORCE_ASSET_ERROR
  ? [...IMAGE_ASSETS, { key: 'debug-missing', path: 'assets/debug-missing.png' }]
  : IMAGE_ASSETS;

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.preload);
  }

  preload(): void {
    for (const { key, path } of REQUESTED_IMAGES) {
      this.load.image(key, path);
    }
  }

  create(): void {
    // Confere as texturas em vez de ouvir `loaderror`: esse evento não dispara quando o servidor
    // responde 200 com algo que não é imagem (o `vite preview` devolve index.html, por exemplo).
    const failedPaths = REQUESTED_IMAGES.filter(({ key }) => !this.textures.exists(key)).map(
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
