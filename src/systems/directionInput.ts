import Phaser from 'phaser';
import { latestDirection, type Direction } from './walk';

/** Liga setas e WASD à cena e devolve a leitura da direção pedida no momento. */
export function createDirectionInput(scene: Phaser.Scene): () => Direction | null {
  const { keyboard } = scene.input;
  if (!keyboard) {
    return () => null;
  }
  // O macOS não avisa quando uma letra é solta com Command apertado; sem isto ela ficaria presa.
  keyboard.on('keyup', (event: KeyboardEvent) => {
    if (event.key === 'Meta') {
      keyboard.resetKeys();
    }
  });

  const { KeyCodes } = Phaser.Input.Keyboard;
  const bindings: readonly (readonly [Direction, number])[] = [
    ['left', KeyCodes.LEFT],
    ['left', KeyCodes.A],
    ['right', KeyCodes.RIGHT],
    ['right', KeyCodes.D],
    ['up', KeyCodes.UP],
    ['up', KeyCodes.W],
    ['down', KeyCodes.DOWN],
    ['down', KeyCodes.S],
  ];
  const keys = bindings.map(([direction, code]) => ({ direction, key: keyboard.addKey(code) }));

  return () =>
    latestDirection(
      keys.map(({ direction, key }) => ({
        direction,
        isDown: key.isDown,
        timeDown: key.timeDown,
      })),
    );
}
