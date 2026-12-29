import Phaser from 'phaser';
import {
  CABIN_LAMPS,
  CABIN_OUTSIDE,
  CAR_BEAM,
  FRIENDS_PHOTO,
  LARGO_BACKGROUND,
  LARGO_LIGHT,
  LARGO_MAP,
  LARGO_PROPS,
  SPRITE_SHEETS,
  THEATRE_VIEW,
  THEATRE_VIEW_GLOW,
  TITLE_BACKGROUND,
  WINDOW_CAR,
  type SpriteSheetAsset,
} from '../config/assets';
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

const IMAGES = [
  TITLE_BACKGROUND,
  LARGO_BACKGROUND,
  LARGO_LIGHT,
  CAR_BEAM,
  CABIN_OUTSIDE,
  CABIN_LAMPS,
  WINDOW_CAR,
  THEATRE_VIEW,
  THEATRE_VIEW_GLOW,
  FRIENDS_PHOTO,
] as const;

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.preload);
  }

  preload(): void {
    for (const { key, path, frameWidth, frameHeight } of REQUESTED_SHEETS) {
      this.load.spritesheet(key, path, { frameWidth, frameHeight });
    }
    for (const { key, path } of IMAGES) {
      this.load.image(key, path);
    }
    this.load.atlas(LARGO_PROPS.key, `${LARGO_PROPS.path}.png`, `${LARGO_PROPS.path}.json`);
    this.load.tilemapTiledJSON(LARGO_MAP.key, LARGO_MAP.path);
  }

  create(): void {
    // Confere o que chegou em vez de ouvir `loaderror`: esse evento não dispara quando o servidor
    // responde 200 com outro conteúdo (o `vite preview` devolve index.html, por exemplo).
    const failedPaths = [...REQUESTED_SHEETS, ...IMAGES]
      .filter(({ key }) => !this.textures.exists(key))
      .map(({ path }) => path);
    // Vale para os dois arquivos: sem a imagem não há textura e sem o JSON não há recortes.
    if (this.textures.get(LARGO_PROPS.key).getFrameNames().length === 0) {
      failedPaths.push(`${LARGO_PROPS.path} (.png ou .json)`);
    }
    if (!this.cache.tilemap.exists(LARGO_MAP.key)) {
      failedPaths.push(LARGO_MAP.path);
    }
    if (failedPaths.length > 0) {
      this.showLoadError(failedPaths);
      return;
    }
    this.scene.launch(SCENE_KEYS.sound);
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
