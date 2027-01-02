import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';
import type { Rect } from '../systems/collision';

export interface PagePicture {
  /** Troca a foto; repetir a mesma não custa nada. */
  readonly setTexture: (key: string) => void;
  /** `place` está em pixels do jogo. Chamar a cada quadro: acompanha o tamanho da janela. */
  readonly show: (place: Rect, alpha: number) => void;
  readonly hide: () => void;
}

/**
 * Foto de verdade por cima do canvas: dentro dele, com 480 × 270 pixels, ela viraria um borrão. Não
 * recebe toques, e a moldura continua desenhada no jogo.
 */
export function createPagePicture(scene: Phaser.Scene): PagePicture {
  const picture = document.createElement('img');
  picture.alt = '';
  picture.className = 'foto';
  picture.hidden = true;
  document.body.append(picture);
  scene.events.once('shutdown', () => picture.remove());
  let shownKey: string | null = null;

  return {
    setTexture: (key) => {
      const source = scene.textures.get(key).getSourceImage();
      if (key === shownKey || !(source instanceof HTMLImageElement || source instanceof HTMLCanvasElement)) {
        return;
      }
      shownKey = key;
      // O Phaser descarta o endereço do arquivo depois de carregar: a imagem é copiada.
      const copy = document.createElement('canvas');
      Object.assign(copy, { width: source.width, height: source.height });
      copy.getContext('2d')?.drawImage(source, 0, 0);
      picture.src = copy.toDataURL('image/jpeg', 0.92);
    },
    show: ({ x, y, width, height }, alpha) => {
      const canvas = scene.game.canvas.getBoundingClientRect();
      const scale = canvas.width / GAME_WIDTH;
      // Descendo para sair, ela não pode passar da borda do jogo.
      const below = Math.max(0, canvas.top + (y + height) * scale - canvas.bottom);
      Object.assign(picture.style, {
        left: `${canvas.left + x * scale}px`,
        top: `${canvas.top + y * scale}px`,
        width: `${width * scale}px`,
        height: `${height * scale}px`,
        opacity: String(alpha),
        clipPath: `inset(0 0 ${below}px 0)`,
      });
      picture.hidden = false;
    },
    hide: () => {
      picture.hidden = true;
    },
  };
}
