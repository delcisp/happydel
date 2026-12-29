import type Phaser from 'phaser';
import { SILENCE_PATH } from '../data/audio';

/** Ainda fora dos tipos do TypeScript: só o Safari tem. */
interface NavigatorWithAudioSession extends Navigator {
  readonly audioSession?: { type: string };
}

/** Gestos em que o navegador deixa ligar o som. No Safari, encostar o dedo não basta: é ao soltar. */
const GESTURES = ['touchend', 'pointerup', 'keydown'] as const;

/**
 * Sem o modo de mídia, o iPhone cala o jogo quando está no modo silencioso. O Safari deixa pedir, mas
 * ignora o pedido, sem erro, quando o jogo está dentro de outra página. Aí um arquivo de silêncio em
 * repetição, começado em um toque, põe o iPhone nesse modo. Devolve o que fazer a cada toque.
 */
function keepMediaMode(): () => void {
  const { audioSession } = navigator as NavigatorWithAudioSession;
  if (!audioSession) {
    return () => undefined;
  }
  audioSession.type = 'playback';
  if (audioSession.type === 'playback') {
    return () => undefined;
  }

  const silence = new Audio(SILENCE_PATH);
  silence.loop = true;
  // Com a página escondida ele para, para não ficar um player do jogo na tela bloqueada.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      silence.pause();
    }
  });
  return () => {
    if (silence.paused) {
      // Uma recusa não é o fim: o próximo toque tenta de novo.
      silence.play().catch(() => undefined);
    }
  };
}

/**
 * Mantém o som vivo no celular (BUG-34). O Phaser só tenta ligá-lo no primeiro toque e, se o navegador
 * recusa, desiste. Aqui cada toque confere se o som está ligado e, se não estiver, liga.
 */
export function keepSoundAwake(game: Phaser.Game, manager: Phaser.Sound.WebAudioSoundManager): void {
  const holdMedia = keepMediaMode();

  const wake = (): void => {
    holdMedia();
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
