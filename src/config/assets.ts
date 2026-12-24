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

/** Os oito NPCs, um por linha, na ordem de `NPCS`; as duas colunas são o repouso. */
export const NPC_SHEET: SpriteSheetAsset = {
  key: 'npcs',
  path: 'assets/sprites/npcs/npcs-sheet.png',
  frameWidth: 32,
  frameHeight: 56,
};

/** Os figurantes, uma pessoa por linha; as colunas estão em `src/systems/extras.ts`. */
export const EXTRA_SHEET: SpriteSheetAsset = {
  key: 'figurantes',
  path: 'assets/sprites/figurantes/figurantes-sheet.png',
  frameWidth: 32,
  frameHeight: 56,
};

/** A banda Casa de Abelha, um músico por linha, na ordem de `BAND`. */
export const BAND_SHEET: SpriteSheetAsset = {
  key: 'banda',
  path: 'assets/sprites/banda/banda-sheet.png',
  frameWidth: 64,
  frameHeight: 56,
};

/** Folhas de quadros carregadas pela PreloadScene. */
export const SPRITE_SHEETS: readonly SpriteSheetAsset[] = [
  DEL_SHEET,
  NPC_SHEET,
  EXTRA_SHEET,
  BAND_SHEET,
];

/** Ilustração da tela inicial, sem a Del e sem os textos. */
export const TITLE_BACKGROUND = { key: 'titulo-fundo', path: 'assets/ui/titulo-fundo.png' } as const;

/** Mapa do Largo, exportado pelo Tiled em JSON. */
export const LARGO_MAP = {
  key: 'largo',
  path: 'assets/maps/largo.tmj',
  objectLayers: {
    props: 'objetos',
    collision: 'colisao',
    points: 'pontos',
    labels: 'rotulos',
    vistas: 'vistas',
    extras: 'figurantes',
  },
  startPoint: 'del_inicio',
  /** Cada nome tem `zona_` e `quadro_` na camada `vistas`. */
  vistas: ['teatro', 'monumento'],
} as const;

/** Chão, prédios e tudo o que fica sempre atrás da Del, com a noite e as luzes já pintadas. */
export const LARGO_BACKGROUND = { key: 'largo-fundo', path: 'assets/maps/largo-fundo.png' } as const;

/** Objetos que a Del contorna. São dois arquivos com o mesmo nome: `.png` e `.json`. */
export const LARGO_PROPS = { key: 'largo-objetos', path: 'assets/maps/largo-objetos' } as const;

/** Cor da luz em cada quadrado de `cellSize` pixels do mapa; só os personagens a usam. */
export const LARGO_LIGHT = {
  key: 'largo-luz',
  path: 'assets/maps/largo-luz.png',
  cellSize: 8,
} as const;
