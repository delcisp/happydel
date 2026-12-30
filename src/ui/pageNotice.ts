import Phaser from 'phaser';

/** Aviso da página, por cima do jogo. Os textos ficam em index.html, para existirem sem o jogo. */
type NoticeState = 'falha' | 'parada';

const notice = (): HTMLElement | null => document.getElementById('aviso');

export function showNotice(state: NoticeState): void {
  const element = notice();
  if (element) {
    element.dataset['estado'] = state;
    element.hidden = false;
  }
}

export function hideNotice(): void {
  const element = notice();
  if (element) {
    element.hidden = true;
  }
}

/** O aparelho pode tomar a placa de vídeo do jogo. Ele espera parado, com um aviso, até ela voltar. */
export function watchGraphics(game: Phaser.Game): void {
  const { LOSE_WEBGL, RESTORE_WEBGL } = Phaser.Renderer.Events;
  game.events.once(Phaser.Core.Events.READY, () => {
    const { renderer } = game;
    if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) {
      return;
    }
    renderer.on(LOSE_WEBGL, () => {
      game.pause();
      showNotice('parada');
    });
    renderer.on(RESTORE_WEBGL, () => {
      hideNotice();
      game.resume();
    });
  });
}
