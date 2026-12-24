import { describe, expect, it } from 'vitest';
import { GAME_HEIGHT, GAME_WIDTH } from '../../src/config/display';
import { POSTCARD_SCALE, POSTCARD_WINDOW } from '../../src/config/postcard';
import { postcardShot } from '../../src/systems/postcard';

const map = { width: 2464, height: 2432 };

describe('foto do postal', () => {
  it('tem 2400 × 1350, com a janela dentro da moldura', () => {
    expect([GAME_WIDTH * POSTCARD_SCALE, GAME_HEIGHT * POSTCARD_SCALE]).toEqual([2400, 1350]);
    expect(POSTCARD_WINDOW.y + POSTCARD_WINDOW.height).toBeLessThan(GAME_HEIGHT);
  });

  it('de perto, cada pixel do jogo vira 4 × 4', () => {
    const camera = { x: 500, y: 600, width: 480, height: 270 };
    const figure = { x: 726, y: 712, width: 28, height: 46 };
    expect(postcardShot(camera, figure, map)).toEqual({
      frame: { x: 506, y: 621, width: POSTCARD_WINDOW.width, height: POSTCARD_WINDOW.height },
      zoom: 5,
    });
  });

  // Larguras da vista com o canvas em 2x, 3x, 5x e 7x, e no meio da passagem.
  it.each([960, 720, 640, 800, 840, 613.7])('com a câmera em %f px, zoom inteiro e a Del inteira', (width) => {
    const camera = { x: 1000, y: 368, width, height: (width * 9) / 16 };
    const figure = { x: 1200, y: camera.y + camera.height - 54, width: 28, height: 46 };
    const { frame, zoom } = postcardShot(camera, figure, map);
    expect(Number.isInteger(zoom)).toBe(true);
    expect([frame.x, frame.y].every(Number.isInteger)).toBe(true);
    expect(frame.y).toBeLessThanOrEqual(figure.y);
    expect(frame.y + frame.height).toBeGreaterThanOrEqual(figure.y + figure.height);
    expect(frame.width * zoom).toBe(POSTCARD_WINDOW.width * POSTCARD_SCALE);
  });

  it('não passa da borda do mapa', () => {
    const { frame } = postcardShot(
      { x: 0, y: 0, width: 480, height: 270 },
      { x: 0, y: 0, width: 28, height: 46 },
      map,
    );
    expect(frame).toMatchObject({ x: 0, y: 0 });
  });
});
