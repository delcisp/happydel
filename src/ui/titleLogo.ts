import type Phaser from 'phaser';
import { PALETTE } from '../config/palette';

/*
 * Letreiro do título. As letras são desenhadas aqui na metade do tamanho e ampliadas por
 * `smoothDouble`, que arredonda os degraus: o resultado tem detalhe de 1 pixel do jogo.
 * A sétima linha de cada desenho é o topo das minúsculas; a vigésima, a linha de base.
 */
const repeat = (count: number, row: string): string[] => Array<string>(count).fill(row);
const BLANK_ABOVE = repeat(6, '');

const LETTER_P = [
  ...BLANK_ABOVE,
  '######.#####...',
  '#############..',
  '..#####..#####.',
  '..####....####.',
  '..####....#####',
  ...repeat(4, '..####.....####'),
  '..####....#####',
  '..####....####.',
  '..#####..#####.',
  '..###########..',
  '..####.#####...',
  ...repeat(4, '..####.........'),
  ...repeat(2, '########.......'),
];

const LETTERS: readonly (readonly string[])[] = [
  [
    ...repeat(2, '########.########'),
    ...repeat(6, '..####.....####..'),
    ...repeat(3, '..#############..'),
    ...repeat(7, '..####.....####..'),
    ...repeat(2, '########.########'),
  ],
  [
    ...BLANK_ABOVE,
    '..########....',
    '.##########...',
    '.###...#####..',
    '........####..',
    '........####..',
    '...#########..',
    '.###########..',
    '#####...####..',
    ...repeat(3, '####....####..'),
    '#####..#####..',
    '.#############',
    '..#####..#####',
  ],
  LETTER_P,
  LETTER_P,
  [
    ...BLANK_ABOVE,
    ...repeat(2, '#######..######'),
    ...repeat(2, '..####....###..'),
    ...repeat(3, '...####..###...'),
    ...repeat(2, '....#######....'),
    '....######.....',
    ...repeat(2, '.....#####.....'),
    '.....####......',
    '.....####......',
    '....####.......',
    '....####.......',
    '...####........',
    '...####........',
    '..####.........',
    '.#####.........',
    '.####..........',
    '#####..........',
  ],
  [
    '#############....',
    '###############..',
    '..####....######.',
    '..####.....#####.',
    ...repeat(12, '..####......#####'),
    '..####.....#####.',
    '..####....######.',
    '###############..',
    '#############....',
  ],
  [
    ...BLANK_ABOVE,
    '....######....',
    '..##########..',
    '.#####..#####.',
    '.####....####.',
    '####......####',
    ...repeat(2, '##############'),
    ...repeat(2, '####..........'),
    '#####.........',
    '.####......###',
    '.######..####.',
    '..##########..',
    '....######....',
  ],
  [...repeat(2, '######..'), ...repeat(16, '..####..'), ...repeat(2, '########')],
];

const LETTER_GAP = 1;
/** Índice do "D", onde a cor muda. */
const LETTER_D_INDEX = 5;
const SCALE = 2;
const MARGIN = 3;
const EXTRUSION = 5;
const MASK_HEIGHT = 28 * SCALE;
/** Contorno de 2 pixels com os cantos cortados. */
const OUTLINE_OFFSETS = [-1, 0, 1].flatMap((side): (readonly [number, number])[] => [
  [-2, side],
  [2, side],
  [side, -2],
  [side, 2],
]);
const TEXTURE_KEY = 'title-logo';

type Mask = readonly (readonly boolean[])[];

/** Dobra o tamanho completando as diagonais (algoritmo EPX/Scale2x). */
function smoothDouble(mask: Mask): boolean[][] {
  const at = (x: number, y: number): boolean => mask[y]?.[x] ?? false;
  return mask.flatMap((row, y) => {
    const top: boolean[] = [];
    const bottom: boolean[] = [];
    row.forEach((self, x) => {
      const up = at(x, y - 1);
      const down = at(x, y + 1);
      const left = at(x - 1, y);
      const right = at(x + 1, y);
      const pick = (vertical: boolean, side: boolean, otherV: boolean, otherS: boolean): boolean =>
        vertical === side && vertical !== otherS && side !== otherV ? vertical : self;
      top.push(pick(up, left, down, right), pick(up, right, down, left));
      bottom.push(pick(down, left, up, right), pick(down, right, up, left));
    });
    return [top, bottom];
  });
}

/** As letras e a coluna em que começa "Del". */
function buildMask(): { mask: boolean[][]; delStart: number } {
  const widths = LETTERS.map((rows) => Math.max(...rows.map((row) => row.length)));
  const totalWidth = widths.reduce((sum, width) => sum + width + LETTER_GAP, -LETTER_GAP);
  const half = Array.from({ length: MASK_HEIGHT / SCALE }, () =>
    Array<boolean>(totalWidth).fill(false),
  );

  let offset = 0;
  let delStart = 0;
  LETTERS.forEach((rows, index) => {
    rows.forEach((row, y) => {
      [...row].forEach((cell, x) => {
        const target = half[y];
        if (cell === '#' && target) {
          target[offset + x] = true;
        }
      });
    });
    if (index === LETTER_D_INDEX) {
      delStart = offset * SCALE;
    }
    offset += (widths[index] ?? 0) + LETTER_GAP;
  });

  return { mask: smoothDouble(half), delStart };
}

/** Desenha "HappyDel" centralizado em `centerX`, com o topo das maiúsculas em `y`. */
export function addTitleLogo(
  scene: Phaser.Scene,
  centerX: number,
  y: number,
): Phaser.GameObjects.Image {
  if (!scene.textures.exists(TEXTURE_KEY)) {
    const { mask, delStart } = buildMask();
    const maskWidth = mask[0]?.length ?? 0;
    const texture = scene.textures.createCanvas(
      TEXTURE_KEY,
      maskWidth + MARGIN * 2,
      MASK_HEIGHT + MARGIN * 2 + EXTRUSION,
    );
    if (texture) {
      paintLogo(texture.context, mask, delStart);
      texture.refresh();
    }
  }
  const image = scene.add.image(0, y - MARGIN, TEXTURE_KEY).setOrigin(0);
  return image.setX(Math.round(centerX - image.width / 2));
}

function paintLogo(context: CanvasRenderingContext2D, mask: Mask, delStart: number): void {
  const stamp = (offsetX: number, offsetY: number, colorAt: (x: number, y: number) => string): void => {
    mask.forEach((row, y) => {
      row.forEach((filled, x) => {
        if (filled) {
          context.fillStyle = colorAt(x, y);
          context.fillRect(MARGIN + x + offsetX, MARGIN + y + offsetY, 1, 1);
        }
      });
    });
  };

  // Contorno e corpo em vinho, depois a face: "Happy" creme e "Del" rosa.
  for (let depth = 0; depth <= EXTRUSION; depth += 1) {
    for (const [x, y] of OUTLINE_OFFSETS) {
      stamp(x, y + depth, () => PALETTE.uiWine);
    }
  }
  stamp(0, 0, (x) => (x < delStart ? PALETTE.whiteLight : PALETTE.titlePink));
}
