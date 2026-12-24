import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { SOUND_ICON_MS } from '../config/sound';
import { fillPlate } from './shapes';

const WIDTH = 23;
const HEIGHT = 17;
const X = GAME_WIDTH - WIDTH - 8;
/** Embaixo do link "Privacidade" da tela inicial. */
const Y = 22;

const SPEAKER = ['...#.', '..##.', '####.', '####.', '####.', '####.', '####.', '..##.', '...#.'];
const WAVES = ['.......', '....#..', '.#...#.', '..#..#.', '..#..#.', '..#..#.', '.#...#.', '....#..', '.......'];
const CROSS = ['.......', '.......', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '.......', '.......'];

/** Alto-falante no canto: some depois de ligar o som e fica enquanto ele está desligado. */
export function createSoundIcon(scene: Phaser.Scene): (isMuted: boolean) => void {
  const icon = scene.add.graphics().setVisible(false);
  let hiding: Phaser.Time.TimerEvent | null = null;

  const paint = (rows: readonly string[], left: number): void => {
    rows.forEach((row, y) => {
      [...row].forEach((cell, x) => {
        if (cell === '#') {
          icon.fillRect(left + x, Y + 4 + y, 1, 1);
        }
      });
    });
  };

  return (isMuted) => {
    hiding?.remove();
    hiding = null;
    icon.clear().setVisible(true);
    fillPlate(icon, X - 1, Y - 1, WIDTH + 2, HEIGHT + 2, PALETTE.delHair);
    fillPlate(icon, X, Y, WIDTH, HEIGHT, PALETTE.uiWine);
    icon.fillStyle(hexToNumber(PALETTE.whiteLight));
    paint(SPEAKER, X + 5);
    paint(isMuted ? CROSS : WAVES, X + 11);
    if (!isMuted) {
      hiding = scene.time.delayedCall(SOUND_ICON_MS, () => icon.setVisible(false));
    }
  };
}
