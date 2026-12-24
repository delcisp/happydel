import type Phaser from 'phaser';
import { STALL_OWNERS } from '../data/calls';
import { StallOwner } from '../entities/StallOwner';
import { lightAt, type LightMap } from '../systems/light';
import { findPoint, type NamedPoint } from '../systems/mapObjects';

/** Os donos das barracas que não conversam, na abertura e no jogo. */
export function addStallOwners(
  scene: Phaser.Scene,
  points: readonly NamedPoint[],
  lightMap: LightMap,
): readonly StallOwner[] {
  return STALL_OWNERS.map((name, row) => {
    const owner = new StallOwner(scene, findPoint(points, name), row);
    owner.setLight(lightAt(lightMap, owner.x, owner.y));
    return owner;
  });
}
