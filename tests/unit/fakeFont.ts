import type Phaser from 'phaser';
import { addPixelText } from '../../src/ui/pixelFont';

interface FontChar {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly xAdvance: number;
}

/** Monta a fonte com uma cena falsa e guarda o que ela registrou e desenhou. */
export function buildFont(): { chars: Record<number, FontChar>; drawn: Set<string> } {
  let chars: Record<number, FontChar> = {};
  const drawn = new Set<string>();
  const text = { setTint: () => text };
  const scene = {
    cache: {
      bitmapFont: {
        exists: () => false,
        add: (_key: string, font: { data: { chars: Record<number, FontChar> } }) => {
          chars = font.data.chars;
        },
      },
    },
    textures: {
      createCanvas: () => ({
        context: { fillStyle: '', fillRect: (x: number, y: number) => drawn.add(`${x},${y}`) },
        refresh: () => undefined,
      }),
    },
    add: { bitmapText: () => text },
  };
  addPixelText(scene as unknown as Phaser.Scene, 0, 0, '', '#ffffff');
  return { chars, drawn };
}
