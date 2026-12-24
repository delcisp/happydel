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

export async function serveTestMap(
  page: Page,
  labels: readonly { name: string; x: number; y: number }[] = [],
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
      objectLayer('pontos', [{ id: 2, name: 'del_inicio', type: '', point: true, ...TEST_MAP.start }]),
      objectLayer('rotulos', labels),
    ],
  };
  await page.route('**/assets/maps/largo.tmj', (route) => route.fulfill({ json: map }));
}
