import type { Vista } from './cameraFrame';
import type { Point, Rect } from './collision';

/** O que usamos de um objeto do Tiled; o formato permite que as medidas faltem. */
export interface MapObject {
  readonly name: string;
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  readonly properties?: unknown;
}

export interface NamedPoint extends Point {
  readonly name: string;
}

export function readRects(objects: readonly MapObject[]): Rect[] {
  return objects.map(({ x = 0, y = 0, width = 0, height = 0 }) => ({ x, y, width, height }));
}

export function readPoints(objects: readonly MapObject[]): NamedPoint[] {
  return objects.map(({ name, x = 0, y = 0 }) => ({ name, x, y }));
}

export function findRect(objects: readonly MapObject[], name: string): Rect {
  const [rect] = readRects(objects.filter((object) => object.name === name));
  if (!rect) {
    throw new Error(`O mapa não tem o retângulo "${name}".`);
  }
  return rect;
}

/** Vista do mapa: `zona_nome` afasta a câmera e `quadro_nome` é o que ela mostra inteiro. */
export function findVista(objects: readonly MapObject[], name: string): Vista {
  return { name, zone: findRect(objects, `zona_${name}`), subject: findRect(objects, `quadro_${name}`) };
}

/** Valor de uma propriedade do Tiled; `undefined` se o objeto não a tem. */
export function readProperty({ properties }: MapObject, property: string): unknown {
  const list: readonly { name?: unknown; value?: unknown }[] = Array.isArray(properties)
    ? properties
    : [];
  return list.find(({ name }) => name === property)?.value;
}

/** Linha do chão em que o objeto se apoia, na propriedade `base` do Tiled. */
export function readBase(object: MapObject): number {
  const base = readProperty(object, 'base');
  if (typeof base !== 'number') {
    throw new Error('Um objeto do mapa está sem a propriedade "base".');
  }
  return base;
}

export function findPoint(points: readonly NamedPoint[], name: string): NamedPoint {
  const point = points.find((candidate) => candidate.name === name);
  if (!point) {
    throw new Error(`O mapa não tem o ponto "${name}".`);
  }
  return point;
}
