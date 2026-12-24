import type Phaser from 'phaser';
import { readBase } from '../systems/mapObjects';

/** Desenha árvores, postes, barracas e outros objetos que a Del contorna. */
export function addMapProps(
  scene: Phaser.Scene,
  tileset: Phaser.Tilemaps.Tileset,
  props: readonly Phaser.Types.Tilemaps.TiledObject[],
): void {
  const texture = tileset.image;
  if (!texture) {
    throw new Error('O conjunto de tiles do mapa não tem imagem.');
  }
  for (const prop of props) {
    const { gid = 0, x = 0, y = 0 } = prop;
    const frame = `tile-${gid}`;
    if (!texture.has(frame)) {
      const corner = tileset.getTileTextureCoordinates(gid) as Phaser.Math.Vector2 | null;
      if (!corner) {
        throw new Error(`O mapa usa o tile ${gid}, que não existe em "${tileset.name}".`);
      }
      texture.add(frame, 0, corner.x, corner.y, tileset.tileWidth, tileset.tileHeight);
    }
    // No Tiled, a posição de um tile solto é a do canto inferior esquerdo.
    scene.add.image(x, y, texture, frame).setOrigin(0, 1).setDepth(readBase(prop));
  }
}
