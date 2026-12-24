import type Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { HappyDelDebug } from '../types/debug';
import type { OpeningScene } from './OpeningScene';
import type { WorldScene } from './WorldScene';

export function installDebugHook(game: Phaser.Game): void {
  const activeWorld = (): WorldScene | null =>
    game.scene.isActive(SCENE_KEYS.world)
      ? game.scene.getScene<WorldScene>(SCENE_KEYS.world)
      : null;

  const hook: HappyDelDebug = {
    get activeScenes() {
      return game.scene.getScenes(true).map((scene) => scene.scene.key);
    },
    get opening() {
      return game.scene.isActive(SCENE_KEYS.opening)
        ? game.scene.getScene<OpeningScene>(SCENE_KEYS.opening).getState()
        : null;
    },
    get player() {
      return activeWorld()?.getPlayer() ?? null;
    },
    get playerLight() {
      return activeWorld()?.getPlayerLight() ?? null;
    },
    get camera() {
      return activeWorld()?.getCameraPosition() ?? null;
    },
  };

  // Sem `writable`, a propriedade fica somente leitura.
  Object.defineProperty(window, '__HAPPYDEL__', { value: Object.freeze(hook) });
}
