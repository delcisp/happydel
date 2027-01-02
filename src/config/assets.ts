import type { Boat } from '../data/monument';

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

/** Retratos da missão do monumento: os barcos, na ordem de `BOATS`, e a estátua do alto. */
/** A Del e os quatro amigos sentados, um por linha: ela e depois eles, na ordem de `NPCS`. */
export const SEATED_SHEET: SpriteSheetAsset = {
  key: 'sentados',
  path: 'assets/sprites/sentados/sentados-sheet.png',
  frameWidth: 32,
  frameHeight: 56,
};

export const BOAT_SHEET: SpriteSheetAsset = {
  key: 'barcos',
  path: 'assets/sprites/barcos/barcos-sheet.png',
  frameWidth: 32,
  frameHeight: 32,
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

/** Vista da janela, em quadros empilhados: céu, Teatro ao longe e as camadas de `windowView.json`. */
export const WINDOW_LAYERS_SHEET: SpriteSheetAsset = {
  key: 'janela-camadas',
  path: 'assets/sprites/abertura/janela-camadas.png',
  frameWidth: 744,
  frameHeight: 206,
};

/** O chão da vista, um quadro por linha: cada uma desliza conforme a distância. */
export const WINDOW_FLOOR_SHEET: SpriteSheetAsset = {
  key: 'janela-chao',
  path: 'assets/sprites/abertura/janela-chao.png',
  frameWidth: 744,
  frameHeight: 1,
};

/** Figurantes da vista, um por linha. Colunas 0 a 5: andando; 6 e 7: conversando. */
export const WINDOW_PEOPLE_SHEET: SpriteSheetAsset = {
  key: 'janela-pessoas',
  path: 'assets/sprites/abertura/janela-pessoas.png',
  frameWidth: 32,
  frameHeight: 40,
};

/** Porta do carro, em volta da vista da janela. */
export const WINDOW_CAR = { key: 'janela-carro', path: 'assets/sprites/abertura/janela-carro.png' } as const;

/** Retratos da abertura: uma linha por pessoa, com a boca fechada e aberta. */
export const PORTRAIT_SHEET: SpriteSheetAsset = {
  key: 'retratos',
  path: 'assets/sprites/abertura/retratos.png',
  frameWidth: 60,
  frameHeight: 60,
};

/** A banda Casa de Abelha, um músico por linha, na ordem de `BAND`. */
export const BAND_SHEET: SpriteSheetAsset = {
  key: 'banda',
  path: 'assets/sprites/banda/banda-sheet.png',
  frameWidth: 64,
  frameHeight: 56,
};

/** Violinista da rua em frente ao Teatro: quatro quadros tocando. */
export const VIOLINIST_SHEET: SpriteSheetAsset = {
  key: 'violinista',
  path: 'assets/sprites/violinista/violinista-sheet.png',
  frameWidth: 32,
  frameHeight: 56,
};

/** Donos das barracas que não conversam, um por linha, na ordem de `STALL_OWNERS`. */
export const STALL_OWNER_SHEET: SpriteSheetAsset = {
  key: 'donos',
  path: 'assets/sprites/donos/donos-sheet.png',
  frameWidth: 32,
  frameHeight: 56,
};

/** Folhas de quadros carregadas pela PreloadScene. */
export const SPRITE_SHEETS: readonly SpriteSheetAsset[] = [
  DEL_SHEET,
  CAR_SHEET,
  CABIN_SHEET,
  CABIN_FACE_SHEET,
  CABIN_LIGHT_SHEET,
  PORTRAIT_SHEET,
  WINDOW_LAYERS_SHEET,
  WINDOW_FLOOR_SHEET,
  WINDOW_PEOPLE_SHEET,
  NPC_SHEET,
  EXTRA_SHEET,
  SEATED_SHEET,
  BOAT_SHEET,
  BAND_SHEET,
  VIOLINIST_SHEET,
  STALL_OWNER_SHEET,
];

/** Ilustração da tela inicial, sem a Del e sem os textos. */
export const TITLE_BACKGROUND = { key: 'titulo-fundo', path: 'assets/ui/titulo-fundo.png' } as const;

/** Frente do Teatro pelo telescópio, em tela cheia, e as luzes que cintilam por cima. */
export const THEATRE_VIEW = { key: 'vista-teatro', path: 'assets/ui/vista-teatro.png' } as const;
export const THEATRE_VIEW_GLOW = {
  key: 'vista-teatro-brilho',
  path: 'assets/ui/vista-teatro-brilho.png',
} as const;

/** Luz somada à cúpula acesa: no mapa e na vista do telescópio. */
export const DOME_GLOW = { key: 'cupula-mapa', path: 'assets/sprites/cupula/mapa.png' } as const;
export const DOME_VIEW_GLOW = {
  key: 'cupula-telescopio',
  path: 'assets/sprites/cupula/telescopio.png',
} as const;

/** Detalhes de fotos da Delciane, sem ninguém. Europa e Ásia ficam com o desenho até haver foto. */
export const BOAT_PHOTOS: Readonly<Partial<Record<Boat, { readonly key: string; readonly path: string }>>> = {
  america: { key: 'foto-america', path: 'assets/fotos/monumento-america.jpg' },
  africa: { key: 'foto-africa', path: 'assets/fotos/monumento-africa.jpg' },
};

/** A foto com os amigos: por enquanto, uma de exemplo. Trocar o arquivo troca a foto. */
export const FRIENDS_PHOTO = { key: 'foto-amigos', path: 'assets/ui/foto-amigos.png' } as const;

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
  telescopePoint: 'telescopio',
  violinistPoint: 'violinista',
  /** Lugar da Del no meio do público. */
  crowdPoint: 'publico',
  /** Lugar da Del entre os amigos, e de quem tira a foto. */
  photoPoint: 'foto',
  photoCameraPoint: 'foto_camera',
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
