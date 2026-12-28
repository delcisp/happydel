import type Phaser from 'phaser';

/** Ainda fora dos tipos do TypeScript: só o Safari tem. */
interface NavigatorWithAudioSession extends Navigator {
  readonly audioSession?: { type: string };
}

/** Gestos em que o navegador deixa ligar o som. No Safari, encostar o dedo não basta: é ao soltar. */
const GESTURES = ['touchend', 'pointerup', 'keydown'] as const;

/**
 * Mantém o som vivo no celular (BUG-34). O Phaser só tenta ligá-lo no primeiro toque e, se o navegador
 * recusa, desiste. Aqui cada toque confere se o som está ligado e, se não estiver, liga.
 */
export function keepSoundAwake(game: Phaser.Game, manager: Phaser.Sound.WebAudioSoundManager): void {
  const { audioSession } = navigator as NavigatorWithAudioSession;
  if (audioSession) {
    // Sem isto o iPhone cala o jogo quando está no modo silencioso.
    audioSession.type = 'playback';
  }

  const wake = (): void => {
    // Dentro de outra página, o toque nem sempre devolve o foco, e sem ele o som fica congelado.
    if (manager.gameLostFocus) {
      window.focus();
      game.events.emit('focus');
    }
    if (manager.context.state !== 'running') {
      // Uma recusa não é o fim: o próximo toque tenta de novo.
      manager.context.resume().then(
        () => {
          if (manager.locked) {
            // O aviso que o próprio Phaser usa; falta nos tipos dele.
            Object.assign(manager, { unlocked: true });
          }
        },
        () => undefined,
      );
    }
  };
  for (const type of GESTURES) {
    window.addEventListener(type, wake, { capture: true });
  }
}
