import type Phaser from 'phaser';
import { LARGO_PROPS } from '../config/assets';
import { readBase } from '../systems/mapObjects';

/** Desenha árvores, postes, barracas e outros objetos que a Del contorna. */
export function addMapProps(
  scene: Phaser.Scene,
  props: readonly Phaser.Types.Tilemaps.TiledObject[],
): void {
  const texture = scene.textures.get(LARGO_PROPS.key);
  for (const prop of props) {
    const { name, x = 0, y = 0 } = prop;
    // Sem esta conferência o Phaser desenharia a folha inteira no lugar do objeto.
    if (!texture.has(name)) {
      throw new Error(`O mapa usa o desenho "${name}", que não existe em "${LARGO_PROPS.path}".`);
    }
    scene.add.image(x, y, texture, name).setOrigin(0).setDepth(readBase(prop));
  }
}
