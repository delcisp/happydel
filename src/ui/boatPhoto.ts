import type Phaser from 'phaser';
import { BOAT_PHOTOS } from '../config/assets';
import { PALETTE } from '../config/palette';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { WorldScene } from '../scenes/WorldScene';
import { createPagePicture } from './pagePicture';
import { fillPlate } from './shapes';

/** À direita, acima da caixa de conversa: o monumento e a Del ficam no meio da tela. */
const PLACE = { x: 364, y: 12, width: 100, height: 150 } as const;
const BORDER = 4;

/** Foto do barco de que o monumento está falando. Sem foto, fica só o desenho na caixa. */
export function createBoatPhoto(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const frame = scene.add.graphics().setVisible(false);
  const plate = (margin: number, color: string): void =>
    fillPlate(
      frame,
      PLACE.x - margin,
      PLACE.y - margin,
      PLACE.width + margin * 2,
      PLACE.height + margin * 2,
      color,
    );
  plate(BORDER + 1, PALETTE.delHair);
  plate(BORDER, PALETTE.delSneakers);
  const picture = createPagePicture(scene);

  const update = (): void => {
    const { boat } = world.monument;
    const photo = boat && BOAT_PHOTOS[boat];
    frame.setVisible(Boolean(photo));
    if (photo) {
      picture.setTexture(photo.key);
      picture.show(PLACE, 1);
    } else {
      picture.hide();
    }
  };
  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}
