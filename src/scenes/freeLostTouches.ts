import type Phaser from 'phaser';

/** Dedos que o jogo acompanha: com um só, um polegar parado na tela impediria o outro de tocar. */
export const TOUCH_POINTERS = 3;

/**
 * O celular às vezes tira um dedo da tela sem avisar. O Phaser continuaria com ele e, sem lugar para
 * um novo, ignoraria os toques. A cada toque, quem não está mais na lista do navegador é solto (BUG-36).
 */
export function freeLostTouches(game: Phaser.Game): void {
  const free = ({ touches }: TouchEvent): void => {
    const present = new Set([...touches].map(({ identifier }) => identifier));
    // O primeiro é o mouse.
    for (const pointer of game.input.pointers.slice(1)) {
      if (pointer.active && !present.has(pointer.identifier)) {
        pointer.reset();
        pointer.active = false;
      }
    }
  };
  // Antes do Phaser, que ouve no canvas e na janela. Vale pela vida inteira da página.
  window.addEventListener('touchstart', free, { capture: true, passive: true });
}
