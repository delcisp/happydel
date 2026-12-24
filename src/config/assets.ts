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

/** Carro da abertura: três quadros da porta, faróis e luz de freio. */
export const CAR_SHEET: SpriteSheetAsset = {
  key: 'carro',
  path: 'assets/sprites/abertura/carro.png',
  frameWidth: 88,
  frameHeight: 104,
};

/** Luz dos faróis no chão. */
export const CAR_BEAM = { key: 'farol', path: 'assets/sprites/abertura/farol.png' } as const;

/** Del dentro do carro, em tela cheia: parada e respirando. */
export const CABIN_SHEET: SpriteSheetAsset = {
  key: 'cabine-del',
  path: 'assets/sprites/abertura/cabine-del.png',
  frameWidth: 480,
  frameHeight: 270,
};

/** Rosto dela nessa cena. Colunas: boca fechada, entreaberta e aberta. Linhas: olhos abertos e fechados. */
export const CABIN_FACE_SHEET: SpriteSheetAsset = {
  key: 'cabine-rosto',
  path: 'assets/sprites/abertura/cabine-rosto.png',
  frameWidth: 46,
  frameHeight: 40,
};

/** Retratos da abertura: uma linha por pessoa, com a boca fechada e aberta. */
export const PORTRAIT_SHEET: SpriteSheetAsset = {
  key: 'retratos',
  path: 'assets/sprites/abertura/retratos.png',
  frameWidth: 60,
  frameHeight: 60,
};

/** Folhas de quadros carregadas pela PreloadScene. */
export const SPRITE_SHEETS: readonly SpriteSheetAsset[] = [
  DEL_SHEET,
  CAR_SHEET,
  CABIN_SHEET,
  CABIN_FACE_SHEET,
  PORTRAIT_SHEET,
];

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
  },
  startPoint: 'del_inicio',
  carStopPoint: 'carro_parada',
  /** Cada nome tem `zona_` e `quadro_` na camada `vistas`. */
  vistas: ['teatro', 'monumento'],
} as const;

/** Chão, prédios e tudo o que fica sempre atrás da Del, com a noite e as luzes já pintadas. */
export const LARGO_BACKGROUND = { key: 'largo-fundo', path: 'assets/maps/largo-fundo.png' } as const;

/** Objetos que a Del contorna. São dois arquivos com o mesmo nome: `.png` e `.json`. */
export const LARGO_PROPS = { key: 'largo-objetos', path: 'assets/maps/largo-objetos' } as const;

/** Cor da luz em cada quadrado de `cellSize` pixels do mapa; só a Del a usa. */
export const LARGO_LIGHT = {
  key: 'largo-luz',
  path: 'assets/maps/largo-luz.png',
  cellSize: 8,
} as const;
