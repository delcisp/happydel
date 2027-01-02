import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LARGO_LIGHT, LARGO_MAP } from '../../src/config/assets';
import { STALL_OWNERS, VENDOR_CALLS } from '../../src/data/calls';
import { TELESCOPE_HEIGHT } from '../../src/config/telescope';
import { FEET_BODY_HEIGHT, FEET_BODY_WIDTH } from '../../src/config/walk';
import { NPCS } from '../../src/data/npcs';
import { isVistaActive } from '../../src/systems/cameraFrame';
import { feetBodyAt, type Rect } from '../../src/systems/collision';
import { readExtras } from '../../src/systems/extras';
import { findPoint, findVista, readBase, readPoints, readRects } from '../../src/systems/mapObjects';
import { nearestTalker } from '../../src/systems/talk';
import { isTelescopeNearest } from '../../src/systems/telescope';

interface MapLayer {
  readonly name: string;
  readonly objects?: Parameters<typeof readPoints>[0];
}

const readMapFile = (name: string): Buffer =>
  readFileSync(new URL(`../../public/assets/maps/${name}`, import.meta.url));

/** Largura e altura gravadas no começo de todo PNG. */
const readPngSize = (name: string): { width: number; height: number } => {
  const png = readMapFile(name);
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
};

const map = JSON.parse(
  readMapFile('largo.tmj').toString('utf8'),
) as {
  readonly width: number;
  readonly height: number;
  readonly tilesets: readonly unknown[];
  readonly layers: readonly MapLayer[];
};

const objectsOf = (layer: string): NonNullable<MapLayer['objects']> =>
  map.layers.find(({ name }) => name === layer)?.objects ?? [];

const points = readPoints(objectsOf('pontos'));
const telescope = findPoint(points, LARGO_MAP.telescopePoint);
const violinist = findPoint(points, LARGO_MAP.violinistPoint);
const npcs = NPCS.map((data) => {
  const { x, y } = findPoint(points, `npc_${data.id}`);
  return { ...data, x: Math.round(x), y: Math.round(y) };
});
const extras = readExtras(objectsOf('figurantes'));
const standing = extras.filter(({ walkTo, isSeated }) => walkTo === null && !isSeated);
/** Não barram ninguém: o móvel em que se sentam já está na colisão. */
const seated = extras.filter(({ isSeated }) => isSeated);
/** Quem anda, com a faixa inteira por onde os pés passam. */
const strollers = extras.flatMap(({ x, y, walkTo }) =>
  walkTo === null
    ? []
    : [
        {
          ...feetBodyAt({ x: Math.min(x, walkTo.x), y: Math.min(y, walkTo.y) }),
          width: Math.abs(walkTo.x - x) + FEET_BODY_WIDTH,
          height: Math.abs(walkTo.y - y) + FEET_BODY_HEIGHT,
        },
      ],
);
const walls = readRects(objectsOf('colisao'));
// As faixas inteiras contam como parede: onde quer que cada um esteja, a Del tem por onde passar.
const obstacles = [...walls, ...[...npcs, ...standing, violinist].map(feetBodyAt), ...strollers];
const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
/** Distância entre dois retângulos; 0 se encostam ou se sobrepõem. */
const gapBetween = (a: Rect, b: Rect): number =>
  Math.hypot(
    Math.max(a.x - b.x - b.width, b.x - a.x - a.width, 0),
    Math.max(a.y - b.y - b.height, b.y - a.y - a.height, 0),
  );
const SEAT_REACH = 12;
const STEP = 4;
const TILE = 16;
const columns = (map.width * TILE) / STEP + 1;

const isFree = (x: number, y: number): boolean =>
  !obstacles.some(
    (rect) =>
      x + FEET_BODY_WIDTH / 2 > rect.x &&
      x - FEET_BODY_WIDTH / 2 < rect.x + rect.width &&
      y > rect.y &&
      y - FEET_BODY_HEIGHT < rect.y + rect.height,
  );

/** Tudo o que os pés alcançam a pé desde `del_inicio`, em passos de 4 px. */
function findReachable(): { x: number; y: number }[] {
  const start = findPoint(points, 'del_inicio');
  const first = { x: Math.round(start.x / STEP) * STEP, y: Math.round(start.y / STEP) * STEP };
  const seen = new Set<number>();
  const queue: { x: number; y: number }[] = [];
  const visit = (x: number, y: number): void => {
    const id = (y / STEP) * columns + x / STEP;
    const isInside = x >= 0 && y >= 0 && x <= map.width * TILE && y <= map.height * TILE;
    if (isInside && !seen.has(id) && isFree(x, y)) {
      seen.add(id);
      queue.push({ x, y });
    }
  };
  visit(first.x, first.y);
  for (const { x, y } of queue) {
    visit(x + STEP, y);
    visit(x - STEP, y);
    visit(x, y + STEP);
    visit(x, y - STEP);
  }
  return queue;
}

describe('mapa do Largo', () => {
  const reachable = findReachable();

  it.each([
    'manauara_mesa',
    'luiz_felipe',
    'marcos',
    'barraca_boa',
    'barraca_momo',
    'barraca_tacaca',
    'barraca_churrasquinho',
    'barraca_kikao',
    'barraca_cupuacu',
    'barraca_pipoca',
    'palco',
    'publico',
    'monumento',
    'barco_sul',
    'barco_norte',
    'barco_oeste',
    'barco_leste',
    'paroquia_porta',
  ])('a Del chega a pé até %s', (name) => {
    const { x, y } = findPoint(points, name);
    const isNear = reachable.some((at) => Math.hypot(at.x - x, at.y - y) <= 1.5 * TILE);
    expect(isNear).toBe(true);
  });

  it.each(npcs.filter(({ talk }) => talk).map(({ id }) => id))('a Del consegue conversar com %s', (id) => {
    expect(reachable.some((feet) => nearestTalker(feet, 'up', npcs)?.id === id)).toBe(true);
  });

  it('a Del chega ao telescópio, e a tecla E é dele', () => {
    expect(reachable.some((feet) => isTelescopeNearest(feet, telescope, npcs))).toBe(true);
  });

  it('a Del não entra no Teatro', () => {
    const door = findPoint(points, 'teatro_porta');
    const inside = reachable.filter(({ x, y }) => Math.abs(x - door.x) < 6 * TILE && y <= door.y);
    expect(inside).toEqual([]);
  });

  it('as ruas estão fechadas antes da borda do mapa', () => {
    const atEdge = reachable.filter(
      ({ x, y }) =>
        x < 2 * TILE ||
        y < 2 * TILE ||
        x > (map.width - 2) * TILE ||
        y > (map.height - 2) * TILE,
    );
    expect(atEdge).toEqual([]);
  });

  it.each(LARGO_MAP.vistas)('a Del alcança a zona que mostra inteiro: %s', (name) => {
    const { zone, subject } = findVista(objectsOf(LARGO_MAP.objectLayers.vistas), name);
    // Com a Del embaixo, cabe na menor vista, de 720 x 405.
    expect(subject.width).toBeLessThanOrEqual(720);
    expect(subject.height).toBeLessThanOrEqual(336);
    expect(reachable.some((feet) => isVistaActive(false, feet, zone))).toBe(true);
  });

  it('nenhum figurante pisa em obstáculo, em um NPC ou em outro figurante', () => {
    expect(extras.length).toBeGreaterThan(0);
    const people = [...standing.map(feetBodyAt), ...strollers];
    const others = [
      ...walls,
      ...[...npcs, violinist, findPoint(points, 'del_inicio')].map(feetBodyAt),
    ];
    expect(walls.some((wall) => overlaps(feetBodyAt(violinist), wall))).toBe(false);
    const bad = people.filter(
      (body, index) =>
        others.some((other) => overlaps(body, other)) ||
        people.some((other, at) => at !== index && overlaps(body, other)),
    );
    expect(bad).toEqual([]);
  });

  it('quem está sentado fica junto de um móvel e não sobrepõe ninguém', () => {
    const seats = seated.map(feetBodyAt);
    const others = [...[...standing, ...npcs].map(feetBodyAt), ...strollers];
    const bad = seats.filter(
      (body, index) =>
        !walls.some((wall) => gapBetween(body, wall) <= SEAT_REACH) ||
        others.some((other) => overlaps(body, other)) ||
        seats.some((other, at) => at !== index && overlaps(body, other)),
    );
    expect(bad).toEqual([]);
  });

  it('existem só as barracas aprovadas pela Delciane', () => {
    const stalls = points.map(({ name }) => name).filter((name) => name.startsWith('barraca'));
    expect(stalls.sort()).toEqual([
      'barraca_boa',
      'barraca_churrasquinho',
      'barraca_cupuacu',
      'barraca_kikao',
      'barraca_momo',
      'barraca_pipoca',
      'barraca_tacaca',
    ]);
    for (const name of [...STALL_OWNERS, ...VENDOR_CALLS.map(({ point }) => point)]) {
      expect(() => findPoint(points, name)).not.toThrow();
    }
  });
});

describe('barracas nas laterais do Largo', () => {
  /** Beiras do Largo: a guia da Rua José Clemente e a fila de bolas de pedra da Rua 10 de Julho. */
  const LEFT_EDGE = (-58 + 88) * TILE;
  const RIGHT_EDGE = (30 + 88) * TILE;
  const stalls = points.filter(({ name }) => name.startsWith('barraca'));

  it.each(stalls)('$name fica na beira, com quem vende do lado de fora', ({ name, x }) => {
    const isLeft = x < LEFT_EDGE;
    expect(isLeft || x > RIGHT_EDGE).toBe(true);
    const product = name.replace('barraca_', '');
    const seller = points.find(({ name: other }) => [`dono_${product}`, `npc_vendedora_${product}`].includes(other));
    expect(seller && (isLeft ? seller.x < x : seller.x > x)).toBe(true);
  });
});

describe('imagens do Largo', () => {
  const { frames } = JSON.parse(readMapFile('largo-objetos.json').toString('utf8')) as {
    readonly frames: Readonly<
      Record<string, { readonly frame: { x: number; y: number; w: number; h: number } }>
    >;
  };
  const props = objectsOf('objetos');

  it('o indicador do telescópio fica logo acima do desenho', () => {
    const drawing = props.find(({ name }) => name.startsWith('telescopio'));
    expect(telescope.y - TELESCOPE_HEIGHT).toBe(drawing?.y);
  });

  it('o atlas tem todos os desenhos que o mapa usa, no mesmo tamanho', () => {
    expect(props.length).toBeGreaterThan(0);
    for (const { name, width, height } of props) {
      expect(frames[name]?.frame, name).toMatchObject({ w: width, h: height });
    }
  });

  it('todo desenho cabe na imagem do atlas', () => {
    const size = readPngSize('largo-objetos.png');
    const outside = Object.entries(frames).filter(
      ([, { frame }]) =>
        frame.x < 0 ||
        frame.y < 0 ||
        frame.x + frame.w > size.width ||
        frame.y + frame.h > size.height,
    );
    expect(outside).toEqual([]);
  });

  it('todo objeto fica em pixel inteiro e tem a linha do chão dentro do mapa', () => {
    for (const prop of props) {
      expect([prop.x, prop.y].every(Number.isInteger), prop.name).toBe(true);
      expect(readBase(prop), prop.name).toBeGreaterThan(0);
      expect(readBase(prop), prop.name).toBeLessThanOrEqual(map.height * TILE);
    }
  });

  it('fundo e luz cobrem o mapa inteiro, e o mapa não usa tiles', () => {
    const size = { width: map.width * TILE, height: map.height * TILE };
    const { cellSize } = LARGO_LIGHT;
    expect(readPngSize('largo-fundo.png')).toEqual(size);
    expect(readPngSize('largo-luz.png')).toEqual({
      width: size.width / cellSize,
      height: size.height / cellSize,
    });
    expect(map.tilesets).toEqual([]);
    expect(map.layers.map(({ name }) => name)).toEqual([
      'objetos',
      'colisao',
      'pontos',
      'rotulos',
      'vistas',
      'figurantes',
    ]);
  });

  it('nenhuma imagem passa de 4096 px, o limite de muitos celulares', () => {
    for (const name of ['largo-fundo.png', 'largo-objetos.png']) {
      const { width, height } = readPngSize(name);
      expect(Math.max(width, height), name).toBeLessThanOrEqual(4096);
    }
  });
});
