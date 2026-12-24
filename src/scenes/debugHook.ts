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
    get extras() {
      return activeWorld()?.getExtras() ?? null;
    },
    get violinist() {
      return activeWorld()?.getViolinist() ?? null;
    },
    get call() {
      const call = activeWorld()?.currentCall;
      return call ? { line: call.line, isNear: call.isNear } : null;
    },
    get telescope() {
      const telescope = activeWorld()?.telescope;
      return telescope
        ? { isPrompted: telescope.isPrompted, isOpen: telescope.isOpen, progress: telescope.progress }
        : null;
    },
    get talk() {
      const talk = activeWorld()?.talk;
      if (!talk) {
        return null;
      }
      const { conversation, prompted, greeters } = talk;
      return {
        conversation: conversation && { id: conversation.id, selected: conversation.selected },
        prompted: prompted?.id ?? null,
        greeters: greeters.map(({ id }) => id),
      };
    },
  };

  // Sem `writable`, a propriedade fica somente leitura.
  Object.defineProperty(window, '__HAPPYDEL__', { value: Object.freeze(hook) });
}
