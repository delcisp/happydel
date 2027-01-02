import type Phaser from 'phaser';
import { LARGO_PROPS } from '../config/assets';
import { PROP_FADE_MS, PROP_HIDING_ALPHA } from '../config/props';
import type { Rect } from '../systems/collision';
import { readBase } from '../systems/mapObjects';

/** Começo do nome dos desenhos que escondem a Del inteira. */
const HIDING_PREFIXES = ['arvore', 'monumento'];

export type MapProp = Phaser.GameObjects.Image;

/** Desenha árvores, postes, barracas e outros objetos que a Del contorna. */
export function addMapProps(
  scene: Phaser.Scene,
  props: readonly Phaser.Types.Tilemaps.TiledObject[],
): MapProp[] {
  const texture = scene.textures.get(LARGO_PROPS.key);
  return props.map((prop) => {
    const { name, x = 0, y = 0 } = prop;
    // Sem esta conferência o Phaser desenharia a folha inteira no lugar do objeto.
    if (!texture.has(name)) {
      throw new Error(`O mapa usa o desenho "${name}", que não existe em "${LARGO_PROPS.path}".`);
    }
    return scene.add.image(x, y, texture, name).setOrigin(0).setDepth(readBase(prop));
  });
}

/**
 * Deixa ver a Del através da copa das árvores grandes e do monumento, que a escondem inteira (BUG-12). Os outros
 * objetos têm muito vazio em volta do desenho e quase nunca a cobrem: ficam como são.
 */
export function revealBehindProps(props: readonly MapProp[], figure: Rect, elapsedMs: number): void {
  const step = elapsedMs / PROP_FADE_MS;
  for (const prop of props) {
    if (!HIDING_PREFIXES.some((prefix) => prop.frame.name.startsWith(prefix))) {
      continue;
    }
    const isHiding = prop.depth > figure.y + figure.height && contains(prop, figure);
    const target = isHiding ? PROP_HIDING_ALPHA : 1;
    prop.setAlpha(prop.alpha + Math.min(Math.max(target - prop.alpha, -step), step));
  }
}

function contains({ x, y, width, height }: Rect, figure: Rect): boolean {
  return (
    figure.x >= x &&
    figure.y >= y &&
    figure.x + figure.width <= x + width &&
    figure.y + figure.height <= y + height
  );
}
