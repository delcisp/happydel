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
/** Índice do "y", de onde sai a onda que sublinha "Del". */
const LETTER_Y_INDEX = 4;
const SCALE = 2;
const MARGIN = 3;
const EXTRUSION = 5;
const BASELINE = 20 * SCALE;
const TAIL_THICKNESS = 7;
const TAIL_AMPLITUDE = 3.5;
const TAIL_PERIOD = 48;
const TAIL_CENTER = BASELINE + 16;
const MASK_HEIGHT = 34 * SCALE;
/** Altura em que a face muda de tom. */
const FACE_CUT_Y = 27;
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

function buildMask(): boolean[][] {
  const widths = LETTERS.map((rows) => Math.max(...rows.map((row) => row.length)));
  const totalWidth = widths.reduce((sum, width) => sum + width + LETTER_GAP, -LETTER_GAP);
  const half = Array.from({ length: MASK_HEIGHT / SCALE }, () =>
    Array<boolean>(totalWidth).fill(false),
  );

  let offset = 0;
  let tailStart = 0;
  LETTERS.forEach((rows, index) => {
    rows.forEach((row, y) => {
      [...row].forEach((cell, x) => {
        const target = half[y];
        if (cell === '#' && target) {
          target[offset + x] = true;
        }
      });
    });
    if (index === LETTER_Y_INDEX) {
      tailStart = offset * SCALE;
    }
    offset += (widths[index] ?? 0) + LETTER_GAP;
  });

  const mask = smoothDouble(half);
  drawTail(mask, tailStart, totalWidth * SCALE);
  return mask;
}

/** Onda do calçamento que continua a perna do "y" até o fim do nome. */
function drawTail(mask: boolean[][], startX: number, endX: number): void {
  for (let x = startX; x < endX; x += 1) {
    const center =
      TAIL_CENTER + TAIL_AMPLITUDE * Math.cos(((x - startX - 6) / TAIL_PERIOD) * Math.PI * 2);
    // Afina nas duas pontas.
    const taper = Math.min(1, (x - startX + 2) / 8, (endX - x) / 14);
    const thickness = Math.max(2, Math.round(TAIL_THICKNESS * taper));
    const top = Math.round(center - TAIL_THICKNESS / 2);
    for (let y = top; y < top + thickness; y += 1) {
      const row = mask[y];
      if (row) {
        row[x] = true;
      }
    }
  }
}

/** Desenha "HappyDel" centralizado em `centerX`, com o topo das maiúsculas em `y`. */
export function addTitleLogo(
  scene: Phaser.Scene,
  centerX: number,
  y: number,
): Phaser.GameObjects.Image {
  if (!scene.textures.exists(TEXTURE_KEY)) {
    const mask = buildMask();
    const maskWidth = mask[0]?.length ?? 0;
    const texture = scene.textures.createCanvas(
      TEXTURE_KEY,
      maskWidth + MARGIN * 2,
      MASK_HEIGHT + MARGIN * 2 + EXTRUSION,
    );
    if (texture) {
      paintLogo(texture.context, mask);
      texture.refresh();
    }
  }
  const image = scene.add.image(0, y - MARGIN, TEXTURE_KEY).setOrigin(0);
  return image.setX(Math.round(centerX - image.width / 2));
}

function paintLogo(context: CanvasRenderingContext2D, mask: Mask): void {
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

  // Contorno e corpo em vinho, depois a face creme, cortada pela mesma onda da cauda.
  for (let depth = 0; depth <= EXTRUSION; depth += 1) {
    for (const [x, y] of OUTLINE_OFFSETS) {
      stamp(x, y + depth, () => PALETTE.uiWine);
    }
  }
  stamp(0, 0, (x, y) =>
    y < FACE_CUT_Y + TAIL_AMPLITUDE * Math.cos((x / TAIL_PERIOD) * Math.PI * 2)
      ? PALETTE.whiteLight
      : PALETTE.theatreCream,
  );
}
