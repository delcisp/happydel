/** Cores da luz em pontos do mapa; 255 em um canal não muda a cor da Del. */
export interface LightMap {
  readonly width: number;
  readonly height: number;
  /** Quantos pixels do mapa cada ponto cobre, em cada eixo. */
  readonly cellSize: number;
  /** RGBA, linha por linha, como em `ImageData.data`. */
  readonly data: ArrayLike<number>;
}

/**
 * Cor da luz no ponto do mapa, em `0xrrggbb`.
 *
 * Mistura os quatro pontos vizinhos conforme a distância até o centro de cada um. Pegar só o mais
 * próximo faria a Del piscar a cada troca. Fora do mapa vale a beirada.
 */
export function lightAt({ width, height, cellSize, data }: LightMap, x: number, y: number): number {
  const column = clamp(x / cellSize - 0.5, width - 1);
  const row = clamp(y / cellSize - 0.5, height - 1);
  const left = Math.floor(column);
  const top = Math.floor(row);
  const right = Math.min(left + 1, width - 1);
  const bottom = Math.min(top + 1, height - 1);

  const channel = (offset: number): number => {
    const at = (cellX: number, cellY: number): number =>
      data[(cellY * width + cellX) * 4 + offset] ?? 0;
    const upper = mix(at(left, top), at(right, top), column - left);
    const lower = mix(at(left, bottom), at(right, bottom), column - left);
    return Math.round(mix(upper, lower, row - top));
  };
  return (channel(0) << 16) | (channel(1) << 8) | channel(2);
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max);
}
