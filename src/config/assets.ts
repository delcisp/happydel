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

/** Rosto dela nessa cena. Colunas: boca fechada, entreaberta, aberta e sorriso. Linhas: olhos abertos e fechados. */
export const CABIN_FACE_SHEET: SpriteSheetAsset = {
  key: 'cabine-rosto',
  path: 'assets/sprites/abertura/cabine-rosto.png',
  frameWidth: 46,
  frameHeight: 40,
};

/** Luz de um poste cruzando o rosto dela com o carro andando. */
export const CABIN_LIGHT_SHEET: SpriteSheetAsset = {
  key: 'cabine-clarao',
  path: 'assets/sprites/abertura/cabine-clarao.png',
  frameWidth: 270,
  frameHeight: 186,
};

/** O que corre atrás dos vidros, desfocado: árvores do Largo e, mais perto, postes e copas. */
export const CABIN_OUTSIDE = { key: 'cabine-fora', path: 'assets/sprites/abertura/cabine-fora.png' } as const;
export const CABIN_LAMPS = { key: 'cabine-luzes', path: 'assets/sprites/abertura/cabine-luzes.png' } as const;

/** Vista da janela do carro, de trás para a frente: praça, árvores e postes, e a porta com a Del. */
export const WINDOW_FAR = { key: 'janela-fundo', path: 'assets/sprites/abertura/janela-fundo.png' } as const;
export const WINDOW_NEAR = { key: 'janela-perto', path: 'assets/sprites/abertura/janela-perto.png' } as const;
export const WINDOW_CAR = { key: 'janela-carro', path: 'assets/sprites/abertura/janela-carro.png' } as const;

/** Figurantes da vista. Colunas 0 a 3: andando; 4 e 5: conversando. */
export const WINDOW_PEOPLE_SHEET: SpriteSheetAsset = {
  key: 'janela-pessoas',
  path: 'assets/sprites/abertura/janela-pessoas.png',
  frameWidth: 28,
  frameHeight: 44,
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
  CABIN_LIGHT_SHEET,
  PORTRAIT_SHEET,
  WINDOW_PEOPLE_SHEET,
  NPC_SHEET,
  EXTRA_SHEET,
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
    extras: 'figurantes',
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

/** Cor da luz em cada quadrado de `cellSize` pixels do mapa; só os personagens a usam. */
export const LARGO_LIGHT = {
  key: 'largo-luz',
  path: 'assets/maps/largo-luz.png',
  cellSize: 8,
} as const;
