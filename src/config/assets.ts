export interface SpriteSheetAsset {
  readonly key: string;
  /** Caminho a partir de `public/`, sem barra inicial. */
  readonly path: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
}

export const DEL_SHEET: SpriteSheetAsset = {
  key: 'del',
  path: 'assets/sprites/del/del-sheet.png',
  frameWidth: 32,
  frameHeight: 56,
};

/** Folhas de quadros carregadas pela PreloadScene. */
export const SPRITE_SHEETS: readonly SpriteSheetAsset[] = [DEL_SHEET];

/** Mapa do Largo, exportado pelo Tiled em JSON. */
export const LARGO_MAP = {
  key: 'largo',
  path: 'assets/maps/largo.tmj',
  tileLayers: { ground: 'chao', blocks: 'blocos' },
  objectLayers: {
    props: 'objetos',
    collision: 'colisao',
    points: 'pontos',
    labels: 'rotulos',
  },
  startPoint: 'del_inicio',
} as const;

/** `name` é o nome do conjunto de tiles dentro do mapa. */
export const BLOCKS_TILESET = {
  key: 'blocos',
  name: 'blocos',
  path: 'assets/tilesets/blocos.png',
} as const;
