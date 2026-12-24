import Phaser from 'phaser';

/**
 * Protótipo da luz em duas camadas (`?debug=luz`): azul-noite em tudo e poças quentes nos postes.
 *
 * As duas camadas são pintadas uma vez só, em uma textura pequena, e viram uma única imagem que
 * multiplica as cores do mapa. Por quadro custa um retângulo do tamanho da tela, com qualquer
 * número de postes. Em troca, a luz é fixa: tremular ou apagar pediria outra técnica.
 */
const LIGHT_MAP_SCALE = 4;
const NIGHT_TINT = '#5a6cae';
/** De fora para dentro: raio em pixels do mapa e cor. Em degraus, como o resto da arte. */
const POOL_RINGS = [
  { radius: 88, color: '#7c7ba6' },
  { radius: 72, color: '#a18a92' },
  { radius: 54, color: '#cba888' },
  { radius: 34, color: '#f4cd90' },
] as const;

/** Posições de teste, em grade; as dos postes de verdade vêm na Etapa 7. */
const LAMP_COLUMNS = 6;
const LAMP_ROWS = 5;

const TEXTURE_KEY = 'light-prototype';

export function addLightPrototype(
  scene: Phaser.Scene,
  mapWidth: number,
  mapHeight: number,
): void {
  const width = Math.ceil(mapWidth / LIGHT_MAP_SCALE);
  const height = Math.ceil(mapHeight / LIGHT_MAP_SCALE);
  const texture = scene.textures.createCanvas(TEXTURE_KEY, width, height);
  if (!texture) {
    return;
  }
  const { context } = texture;
  context.fillStyle = NIGHT_TINT;
  context.fillRect(0, 0, width, height);
  // Onde duas poças se encontram vale a mais clara.
  context.globalCompositeOperation = 'lighten';
  for (const { radius, color } of POOL_RINGS) {
    context.fillStyle = color;
    for (let i = 0; i < LAMP_COLUMNS * LAMP_ROWS; i++) {
      const lampX = (((i % LAMP_COLUMNS) + 0.5) * width) / LAMP_COLUMNS;
      const lampY = ((Math.floor(i / LAMP_COLUMNS) + 0.5) * height) / LAMP_ROWS;
      fillPixelCircle(context, lampX, lampY, radius / LIGHT_MAP_SCALE);
    }
  }
  texture.refresh();

  scene.add
    .image(0, 0, TEXTURE_KEY)
    .setOrigin(0)
    .setScale(LIGHT_MAP_SCALE)
    .setDepth(mapHeight + 1)
    .setBlendMode(Phaser.BlendModes.MULTIPLY);
}

/** Círculo em linhas de pixels inteiros, sem a suavização de `arc`. */
function fillPixelCircle(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
): void {
  for (let row = -Math.floor(radius); row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius * radius - row * row));
    context.fillRect(Math.round(centerX) - half, Math.round(centerY) + row, half * 2, 1);
  }
}
