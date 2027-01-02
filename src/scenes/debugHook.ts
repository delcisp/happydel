import type Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { HappyDelDebug } from '../types/debug';
import type { EndingScene } from './EndingScene';
import type { OpeningScene } from './OpeningScene';
import type { SoundScene } from './SoundScene';
import type { WorldScene } from './WorldScene';

export function installDebugHook(game: Phaser.Game): void {
  const activeWorld = (): WorldScene | null =>
    game.scene.isActive(SCENE_KEYS.world)
      ? game.scene.getScene<WorldScene>(SCENE_KEYS.world)
      : null;

  const hook: HappyDelDebug = {
    get activeScenes() {
      return game.scene
        .getScenes(true)
        .map((scene) => scene.scene.key)
        .filter((key) => key !== SCENE_KEYS.sound);
    },
    get opening() {
      return game.scene.isActive(SCENE_KEYS.opening)
        ? game.scene.getScene<OpeningScene>(SCENE_KEYS.opening).getState()
        : null;
    },
    get ending() {
      return game.scene.isActive(SCENE_KEYS.ending)
        ? game.scene.getScene<EndingScene>(SCENE_KEYS.ending).getState()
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
    get mission() {
      const missions = activeWorld()?.missions;
      return missions ? { hint: missions.hint, completed: missions.completed } : null;
    },
    get vendorCall() {
      const call = activeWorld()?.currentCall;
      return call ? { line: call.line, isNear: call.isNear } : null;
    },
    get sound() {
      return game.scene.isActive(SCENE_KEYS.sound)
        ? game.scene.getScene<SoundScene>(SCENE_KEYS.sound).getState()
        : null;
    },
    get telescope() {
      const telescope = activeWorld()?.telescope;
      return telescope
        ? { isPrompted: telescope.isPrompted, isOpen: telescope.isOpen, progress: telescope.progress }
        : null;
    },
    get call() {
      const world = activeWorld();
      return world
        ? {
            isPrompted: world.call.prompted !== null,
            called: world.call.calledCount,
            isDomeLit: world.isDomeLit,
          }
        : null;
    },
    get monument() {
      const monument = activeWorld()?.monument;
      return monument ? { isPrompted: monument.isPrompted, lit: monument.lit } : null;
    },
    get photo() {
      const world = activeWorld();
      if (!world) {
        return null;
      }
      const { prompted, isBusy, progress } = world.photo;
      const friends = world.talk.npcs.filter(({ greets }) => greets).map(({ x, y }) => ({ x, y }));
      return { isPrompted: prompted !== null, isBusy, progress, friends };
    },
    get talk() {
      const talk = activeWorld()?.talk;
      if (!talk) {
        return null;
      }
      const { conversation, prompted, greeters } = talk;
      return {
        conversation: conversation && {
          id: conversation.id,
          page: conversation.page,
          selected: conversation.selected,
        },
        prompted: prompted?.id ?? null,
        greeters: greeters.map(({ id }) => id),
      };
    },
  };

  // Sem `writable`, a propriedade fica somente leitura.
  Object.defineProperty(window, '__HAPPYDEL__', { value: Object.freeze(hook) });
}
