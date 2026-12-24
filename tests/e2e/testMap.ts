import type { Page } from '@playwright/test';

/**
 * Mapa pequeno e fixo, no mesmo formato do Largo, para as regras de movimento não dependerem de
 * onde o Largo tem paredes.
 */
export const TEST_MAP = {
  start: { x: 480, y: 270 },
  /** Mais fina que um passo de quadro lento. */
  wall: { x: 440, y: 150, width: 80, height: 2 },
};

const COLUMNS = 60;
const ROWS = 34;

export async function serveTestMap(page: Page): Promise<void> {
  const tileLayer = (name: string, tile: number): object => ({
    type: 'tilelayer',
    name,
    width: COLUMNS,
    height: ROWS,
    data: Array.from({ length: COLUMNS * ROWS }, () => tile),
    x: 0,
    y: 0,
    opacity: 1,
    visible: true,
  });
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
    tilesets: [
      {
        firstgid: 1,
        name: 'blocos',
        image: '../tilesets/blocos.png',
        imagewidth: 16,
        imageheight: 16,
        tilewidth: 16,
        tileheight: 16,
        tilecount: 1,
        columns: 1,
        margin: 0,
        spacing: 0,
      },
    ],
    layers: [
      tileLayer('chao', 1),
      tileLayer('blocos', 0),
      objectLayer('objetos', []),
      objectLayer('colisao', [{ id: 1, name: '', type: '', ...TEST_MAP.wall }]),
      objectLayer('pontos', [{ id: 2, name: 'del_inicio', type: '', point: true, ...TEST_MAP.start }]),
      objectLayer('rotulos', []),
    ],
  };
  await page.route('**/assets/maps/largo.tmj', (route) => route.fulfill({ json: map }));
}
