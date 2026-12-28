import type Phaser from 'phaser';

/*
 * Fonte bitmap própria do HappyDel, desenhada aqui.
 *
 * Cada bloco lista os caracteres e, abaixo, as linhas com um desenho por coluna, separados por
 * espaço. A primeira linha é o topo das maiúsculas; a sétima é a linha de base; a oitava e a nona,
 * quando existem, são as descendentes.
 */
interface GlyphSheet {
  readonly chars: string;
  readonly rows: readonly string[];
}

const GLYPH_SHEETS: readonly GlyphSheet[] = [
  {
    chars: 'ABCDEFGHIJKLM',
    rows: [
      '.###. ####. .###. ####. #### #### .###. #...# ### ..### #...# #... #...#',
      '#...# #...# #...# #...# #... #... #...# #...# .#. ...#. #..#. #... ##.##',
      '#...# #...# #.... #...# #... #... #.... #...# .#. ...#. #.#.. #... #.#.#',
      '##### ####. #.... #...# ###. ###. #.### ##### .#. ...#. ##... #... #.#.#',
      '#...# #...# #.... #...# #... #... #...# #...# .#. ...#. #.#.. #... #...#',
      '#...# #...# #...# #...# #... #... #...# #...# .#. #..#. #..#. #... #...#',
      '#...# ####. .###. ####. #### #... .###. #...# ### .##.. #...# #### #...#',
    ],
  },
  {
    chars: 'NOPQRSTUVWXYZ',
    rows: [
      '#...# .###. ####. .###. ####. .#### ##### #...# #...# #...# #...# #...# #####',
      '##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# #...# #...# ....#',
      '##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# .#.#. .#.#. ...#.',
      '#.#.# #...# ####. #...# ####. .###. ..#.. #...# #...# #.#.# ..#.. ..#.. ..#..',
      '#..## #...# #.... #.#.# #.#.. ....# ..#.. #...# .#.#. #.#.# .#.#. ..#.. .#...',
      '#..## #...# #.... #..#. #..#. ....# ..#.. #...# .#.#. ##.## #...# ..#.. #....',
      '#...# .###. #.... .##.# #...# ####. ..#.. .###. ..#.. #...# #...# ..#.. #####',
    ],
  },
  {
    chars: 'abcdefghijklm',
    rows: [
      '..... #.... .... ....# ..... ..## ..... #.... # ..# #... #. .......',
      '..... #.... .... ....# ..... .#.. ..... #.... . ... #... #. .......',
      '.###. ####. .### .#### .###. #### .#### ####. # ..# #..# #. ######.',
      '....# #...# #... #...# #...# .#.. #...# #...# # ..# #.#. #. #..#..#',
      '.#### #...# #... #...# ##### .#.. #...# #...# # ..# ##.. #. #..#..#',
      '#...# #...# #... #...# #.... .#.. #...# #...# # ..# #.#. #. #..#..#',
      '.#### ####. .### .#### .#### .#.. .#### #...# # ..# #..# .# #..#..#',
      '..... ..... .... ..... ..... .... ....# ..... . ..# .... .. .......',
      '..... ..... .... ..... ..... .... .###. ..... . ##. .... .. .......',
    ],
  },
  {
    chars: 'nopqrstuvwxyz',
    rows: [
      '..... ..... ..... ..... .... .... .#.. ..... ..... ....... ..... ..... ....',
      '..... ..... ..... ..... .... .... .#.. ..... ..... ....... ..... ..... ....',
      '####. .###. ####. .#### #.## .### #### #...# #...# #..#..# #...# #...# ####',
      '#...# #...# #...# #...# ##.. #... .#.. #...# #...# #..#..# .#.#. #...# ...#',
      '#...# #...# #...# #...# #... .##. .#.. #...# #...# #..#..# ..#.. #...# .##.',
      '#...# #...# #...# #...# #... ...# .#.. #...# .#.#. #..#..# .#.#. #...# #...',
      '#...# .###. ####. .#### #... ###. ..## .#### ..#.. .##.##. #...# .#### ####',
      '..... ..... #.... ....# .... .... .... ..... ..... ....... ..... ....# ....',
      '..... ..... #.... ....# .... .... .... ..... ..... ....... ..... .###. ....',
    ],
  },
  {
    chars: '©',
    rows: [
      '.#####.',
      '#.....#',
      '#..##.#',
      '#.#...#',
      '#..##.#',
      '#.....#',
      '.#####.',
    ],
  },
  {
    chars: '0123456789',
    rows: [
      '.###. .#. .###. ####. ...#. ##### .###. ##### .###. .###.',
      '#...# ##. #...# ....# ..##. #.... #.... ....# #...# #...#',
      '#..## .#. ....# ....# .#.#. ####. #.... ...#. #...# #...#',
      '#.#.# .#. ...#. .###. #..#. ....# ####. ...#. .###. .####',
      '##..# .#. ..#.. ....# ##### ....# #...# ..#.. #...# ....#',
      '#...# .#. .#... ....# ...#. #...# #...# ..#.. #...# ....#',
      '.###. ### ##### ####. ...#. .###. .###. ..#.. .###. .###.',
    ],
  },
  {
    chars: '.,!?:;\'"“”‘’…·-–—/()',
    rows: [
      '. .. # .###. . .. # #.# .#.# .#.# .# .# ..... . ... .... ...... ...# .# #.',
      '. .. # #...# . .. # #.# #.#. .#.# #. .# ..... . ... .... ...... ...# #. .#',
      '. .. # ....# # .# . ... #.#. #.#. #. #. ..... . ... .... ...... ..#. #. .#',
      '. .. # ..##. . .. . ... .... .... .. .. ..... # ### #### ###### ..#. #. .#',
      '. .. # ..#.. . .. . ... .... .... .. .. ..... . ... .... ...... .#.. #. .#',
      '. .# . ..... . .# . ... .... .... .. .. ..... . ... .... ...... .#.. #. .#',
      '# .# # ..#.. # .# . ... .... .... .. .. #.#.# . ... .... ...... #... #. .#',
      '. #. . ..... . #. . ... .... .... .. .. ..... . ... .... ...... #... .# #.',
    ],
  },
  {
    chars: '+%&$@#*=ºª←→↑↓',
    rows: [
      '..... ##..# .##.. ..#.. .###. .#.#. ..... .... .#. .## ..... ..... ..... .....',
      '..#.. ##.#. #..#. .#### #...# ##### #.#.# .... #.# #.# ..#.. ..#.. ..#.. ..#..',
      '..#.. ...#. #.#.. #.#.. #.### .#.#. .###. #### .#. .## .#... ...#. .###. ..#..',
      '##### ..#.. .#... .###. #.#.# .#.#. #.#.# .... ... ... ##### ##### #.#.# #.#.#',
      '..#.. .#... #.#.# ..#.# #.### ##### ..... #### ### ### .#... ...#. ..#.. .###.',
      '..#.. .#.## #..#. ####. #.... .#.#. ..... .... ... ... ..#.. ..#.. ..#.. ..#..',
      '..... #..## .##.# ..#.. .###. ..... ..... .... ... ... ..... ..... ..... .....',
    ],
  },
  // Sem o pingo, para receber acento.
  { chars: 'ı', rows: ['.', '.', '#', '#', '#', '#', '#'] },
];

/** Acentos em duas linhas. A coluna do meio do desenho cai no meio da letra. */
const ACCENTS = {
  acute: ['...#.', '..#..'],
  grave: ['.#...', '..#..'],
  circumflex: ['..#..', '.#.#.'],
  tilde: ['.#..#', '#.##.'],
  diaeresis: ['.....', '.#.#.'],
  cedilla: ['..#..', '.##..'],
} as const;

type Accent = keyof typeof ACCENTS;

/** Letra acentuada → letra base e acento. */
const ACCENTED: Readonly<Record<string, readonly [string, Accent]>> = {
  á: ['a', 'acute'],
  à: ['a', 'grave'],
  â: ['a', 'circumflex'],
  ã: ['a', 'tilde'],
  é: ['e', 'acute'],
  ê: ['e', 'circumflex'],
  í: ['ı', 'acute'],
  ó: ['o', 'acute'],
  ô: ['o', 'circumflex'],
  õ: ['o', 'tilde'],
  ú: ['u', 'acute'],
  ü: ['u', 'diaeresis'],
  ç: ['c', 'cedilla'],
  ñ: ['n', 'tilde'],
  Á: ['A', 'acute'],
  À: ['A', 'grave'],
  Â: ['A', 'circumflex'],
  Ã: ['A', 'tilde'],
  É: ['E', 'acute'],
  Ê: ['E', 'circumflex'],
  Í: ['I', 'acute'],
  Ó: ['O', 'acute'],
  Ô: ['O', 'circumflex'],
  Õ: ['O', 'tilde'],
  Ú: ['U', 'acute'],
  Ü: ['U', 'diaeresis'],
  Ç: ['C', 'cedilla'],
  Ñ: ['N', 'tilde'],
};

const FONT_KEY = 'happydel-pixel';
/** Linhas acima das maiúsculas: duas do acento e uma de respiro. */
const ACCENT_ROWS = 3;
const CAP_HEIGHT = 7;
const DESCENDER_ROWS = 2;
const GLYPH_HEIGHT = ACCENT_ROWS + CAP_HEIGHT + DESCENDER_ROWS;
const LETTER_GAP = 1;
const SPACE_ADVANCE = 4;
const LINE_HEIGHT = 14;
const ATLAS_WIDTH = 256;
/** Espaço vazio em volta de cada letra no atlas, para uma não vazar na outra. */
const ATLAS_GAP = 2;

interface Pixel {
  readonly x: number;
  readonly y: number;
}

interface Glyph {
  readonly width: number;
  readonly pixels: readonly Pixel[];
}

function readPixels(rows: readonly string[], offsetX: number, offsetY: number): Pixel[] {
  return rows.flatMap((row, y) =>
    [...row].flatMap((cell, x) => (cell === '#' ? [{ x: x + offsetX, y: y + offsetY }] : [])),
  );
}

function buildGlyphs(): Map<string, Glyph> {
  const glyphs = new Map<string, Glyph>();

  for (const { chars, rows } of GLYPH_SHEETS) {
    const columns = rows.map((row) => row.split(' '));
    [...chars].forEach((char, index) => {
      const drawing = columns.map((row) => row[index] ?? '');
      glyphs.set(char, {
        width: drawing[0]?.length ?? 0,
        pixels: readPixels(drawing, 0, ACCENT_ROWS),
      });
    });
  }

  for (const [char, [baseChar, accent]] of Object.entries(ACCENTED)) {
    const base = glyphs.get(baseChar);
    if (!base) {
      continue;
    }
    const isLowercase = char === char.toLowerCase();
    const accentY =
      accent === 'cedilla' ? ACCENT_ROWS + CAP_HEIGHT : isLowercase ? ACCENT_ROWS - 1 : 0;
    const accentX = Math.floor((base.width - 5) / 2);
    const pixels = [...base.pixels, ...readPixels(ACCENTS[accent], accentX, accentY)];
    // Em letra estreita (í) o acento passa da borda: desloca tudo para dentro.
    const minX = Math.min(...pixels.map(({ x }) => x));
    const maxX = Math.max(...pixels.map(({ x }) => x));
    glyphs.set(char, {
      width: Math.max(base.width, maxX + 1) - Math.min(0, minX),
      pixels: pixels.map(({ x, y }) => ({ x: x - Math.min(0, minX), y })),
    });
  }

  return glyphs;
}

/**
 * Monta o atlas de uma cor e registra a fonte no cache do jogo. Só trabalha na primeira chamada de
 * cada cor. A cor vai no desenho, e não por tint, que não funciona sem WebGL (BUG-02).
 */
function ensurePixelFont(scene: Phaser.Scene, color: string): string {
  const { bitmapFont } = scene.cache;
  const fontKey = `${FONT_KEY}-${color}`;
  if (bitmapFont.exists(fontKey)) {
    return fontKey;
  }

  const glyphs = buildGlyphs();
  const cellHeight = GLYPH_HEIGHT + ATLAS_GAP;
  const placed: { char: string; glyph: Glyph; x: number; y: number }[] = [];
  let cursorX = 0;
  let cursorY = 0;
  for (const [char, glyph] of glyphs) {
    if (cursorX + glyph.width > ATLAS_WIDTH) {
      cursorX = 0;
      cursorY += cellHeight;
    }
    placed.push({ char, glyph, x: cursorX, y: cursorY });
    cursorX += glyph.width + ATLAS_GAP;
  }

  const atlasHeight = cursorY + cellHeight;
  const texture = scene.textures.createCanvas(fontKey, ATLAS_WIDTH, atlasHeight);
  if (!texture) {
    throw new Error('Não foi possível montar a fonte do jogo.');
  }
  texture.context.fillStyle = color;

  const chars: Record<number, Phaser.Types.GameObjects.BitmapText.BitmapFontCharacterData> = {};
  const addChar = (char: string, x: number, y: number, width: number, advance: number): void => {
    chars[char.charCodeAt(0)] = {
      x,
      y,
      width,
      height: GLYPH_HEIGHT,
      centerX: Math.floor(width / 2),
      centerY: Math.floor(GLYPH_HEIGHT / 2),
      xOffset: 0,
      yOffset: 0,
      xAdvance: advance,
      u0: x / ATLAS_WIDTH,
      v0: 1 - y / atlasHeight,
      u1: (x + width) / ATLAS_WIDTH,
      v1: 1 - (y + GLYPH_HEIGHT) / atlasHeight,
      data: {},
      kerning: {},
      // O tipo do Phaser esqueceu `xAdvance`, que o BitmapText usa.
    } as Phaser.Types.GameObjects.BitmapText.BitmapFontCharacterData;
  };

  for (const { char, glyph, x, y } of placed) {
    for (const pixel of glyph.pixels) {
      texture.context.fillRect(x + pixel.x, y + pixel.y, 1, 1);
    }
    addChar(char, x, y, glyph.width, glyph.width + LETTER_GAP);
  }
  addChar(' ', 0, 0, 0, SPACE_ADVANCE);
  texture.refresh();

  bitmapFont.add(fontKey, {
    data: { font: fontKey, size: GLYPH_HEIGHT, lineHeight: LINE_HEIGHT, chars, retroFont: false },
    texture: fontKey,
    frame: null,
  });
  return fontKey;
}

/** Distância do topo do texto até o topo das maiúsculas, para alinhar com molduras. */
export const PIXEL_TEXT_CAP_TOP = ACCENT_ROWS;
export const PIXEL_TEXT_CAP_HEIGHT = CAP_HEIGHT;

/**
 * Escreve com a fonte do jogo. `x` e `y` são o canto superior esquerdo e devem ser inteiros.
 * Para quebrar linhas, use `setMaxWidth` no objeto devolvido; não mude a escala.
 */
export function addPixelText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  color: string,
): Phaser.GameObjects.BitmapText {
  return scene.add.bitmapText(x, y, ensurePixelFont(scene, color), text);
}
