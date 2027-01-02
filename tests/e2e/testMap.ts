import type { Page } from '@playwright/test';
import { STALL_OWNERS } from '../../src/data/calls';
import { NPCS } from '../../src/data/npcs';
import { BAND } from '../../src/systems/band';
import type { Point } from '../../src/systems/collision';

/**
 * Mapa pequeno e fixo, no mesmo formato do Largo, para as regras de movimento não dependerem de
 * onde o Largo tem paredes.
 */
export const TEST_MAP = {
  start: { x: 480, y: 270 },
  /** Mais fina que um passo de quadro lento. */
  wall: { x: 440, y: 150, width: 80, height: 2 },
};

const BOAT_SIDES = ['barco_sul', 'barco_norte', 'barco_oeste', 'barco_leste'] as const;
const PLACES = ['telescopio', 'violinista', 'palco', 'publico', ...BOAT_SIDES, 'foto', 'foto_camera', 'barraca_churrasquinho', ...STALL_OWNERS] as const;

/** A Del chega à zona andando uns 60 px para a direita. */
export const TEST_VISTA = {
  zone: { x: 540, y: 200, width: 200, height: 100 },
  subject: { x: 400, y: 20, width: 384, height: 336 },
};
/** Fora do mapa: sem isto, os testes de movimento passariam pela vista. */
const UNREACHABLE_VISTA = {
  zone: { x: -1000, y: 0, width: 16, height: 16 },
  subject: { x: 0, y: 0, width: 16, height: 16 },
};

/** Longe da Del, para não aparecerem nem barrarem o caminho. */
const UNREACHABLE_NPC: Point = { x: -1000, y: 0 };

/** Figurante com os nomes das propriedades do mapa. */
export interface TestExtra extends Point {
  readonly pessoa: number;
  readonly pose: string;
  readonly danca: boolean;
  readonly ate_x?: number;
  readonly ate_y?: number;
  readonly foto?: string;
  readonly sentado?: boolean;
  readonly ordem?: number;
}

const COLUMNS = 60;
const ROWS = 34;

export async function serveTestMap(
  page: Page,
  labels: readonly { name: string; x: number; y: number }[] = [],
  vista: typeof TEST_VISTA = UNREACHABLE_VISTA,
  npcs: Readonly<Record<string, Point>> = {},
  extras: readonly TestExtra[] = [],
  places: Partial<Record<(typeof PLACES)[number], Point>> = {},
  vistaName: 'teatro' | 'monumento' = 'monumento',
): Promise<void> {
  const objectLayer = (name: string, objects: readonly object[]): object => ({
    type: 'objectgroup',
    name,
    objects,
    x: 0,
    y: 0,
    opacity: 1,
    visible: true,
  });
  const map = {
    type: 'map',
    version: '1.10',
    orientation: 'orthogonal',
    renderorder: 'right-down',
    infinite: false,
    width: COLUMNS,
    height: ROWS,
    tilewidth: 16,
    tileheight: 16,
    tilesets: [],
    layers: [
      objectLayer('objetos', []),
      objectLayer('colisao', [{ id: 1, name: '', type: '', ...TEST_MAP.wall }]),
      objectLayer('pontos', [
        { id: 2, name: 'del_inicio', type: '', point: true, ...TEST_MAP.start },
        ...NPCS.map(({ id }, index) => ({
          id: 10 + index,
          name: `npc_${id}`,
          type: '',
          point: true,
          ...(npcs[id] ?? UNREACHABLE_NPC),
        })),
        ...['palco_ordem', ...BAND.map((name) => `banda_${name}`)].map((name, index) => ({
          id: 30 + index,
          name,
          type: '',
          point: true,
          ...UNREACHABLE_NPC,
        })),
        ...PLACES.map((name, index) => ({
          id: 40 + index,
          name,
          type: '',
          point: true,
          ...(places[name] ?? UNREACHABLE_NPC),
        })),
      ]),
      objectLayer('rotulos', labels),
      objectLayer('vistas', [
        ...['teatro', 'monumento'].flatMap((name, index) => {
          const { zone, subject } = name === vistaName ? vista : UNREACHABLE_VISTA;
          return [
            { id: 3 + index * 2, name: `zona_${name}`, type: '', ...zone },
            { id: 4 + index * 2, name: `quadro_${name}`, type: '', ...subject },
          ];
        }),
      ]),
      objectLayer(
        'figurantes',
        extras.map(({ x, y, ...values }) => ({
          name: '',
          type: '',
          point: true,
          x,
          y,
          properties: Object.entries(values).map(([name, value]) => ({ name, value })),
        })),
      ),
    ],
  };
  await page.route('**/assets/maps/largo.tmj', (route) => route.fulfill({ json: map }));
}
