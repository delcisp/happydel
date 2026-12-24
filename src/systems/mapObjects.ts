import type { Point, Rect } from './collision';

/** O que usamos de um objeto do Tiled; o formato permite que as medidas faltem. */
interface MapObject {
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

/** Linha do chão em que o objeto se apoia, na propriedade `base` do Tiled. */
export function readBase({ properties }: MapObject): number {
  const list: readonly { name?: unknown; value?: unknown }[] = Array.isArray(properties)
    ? properties
    : [];
  const base = list.find(({ name }) => name === 'base')?.value;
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
