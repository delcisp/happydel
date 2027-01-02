import type Phaser from 'phaser';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { WorldScene } from '../scenes/WorldScene';
import { padDirection } from '../systems/touchPad';
import type { Direction } from '../systems/walk';

/** Uma tecla do jogo, como o teclado de verdade a informa. */
interface GameKey {
  readonly key: string;
  readonly keyCode: number;
}

const DIRECTION_KEYS: Readonly<Record<Direction, GameKey>> = {
  left: { key: 'ArrowLeft', keyCode: 37 },
  up: { key: 'ArrowUp', keyCode: 38 },
  right: { key: 'ArrowRight', keyCode: 39 },
  down: { key: 'ArrowDown', keyCode: 40 },
};
/** Fração do direcional, a partir do meio, em que o dedo não anda. */
const DEAD_SHARE = 0.1;

/** Desenhos dos botões, um pixel por `#`. */
const ARROW_UP = ['...##...', '..####..', '.######.', '########'];
const LETTER_E = ['#####', '#....', '#....', '####.', '#....', '#....', '#####'];
const CAMERA = ['...####...', '..######..', '##########', '####..####', '###.##.###', '###.##.###', '####..####', '##########'];
const SPEAKER = ['...#.....', '..##..#..', '####...#.', '####.#.#.', '####.#.#.', '####...#.', '..##..#..', '...#.....'];

const BUTTONS = [
  { id: 'interagir', label: 'Interagir', key: { key: 'e', keyCode: 69 }, icon: LETTER_E },
  { id: 'postal', label: 'Salvar postal', key: { key: 'p', keyCode: 80 }, icon: CAMERA },
  { id: 'som', label: 'Ligar ou desligar o som', key: { key: 'm', keyCode: 77 }, icon: SPEAKER },
] as const;

let isTouch = window.matchMedia('(pointer: coarse)').matches;
// Notebook com tela de toque: vale o que a pessoa usou por último.
window.addEventListener('pointerdown', ({ pointerType }) => {
  isTouch = pointerType === 'touch' || (isTouch && pointerType !== 'mouse');
});
window.addEventListener('keydown', ({ isTrusted }) => {
  isTouch &&= !isTrusted;
});

export function isUsingTouch(): boolean {
  return isTouch;
}

/**
 * Direcional e botões por cima da página, só em tela de toque. Ficam fora do canvas para aproveitar
 * as sobras dos lados do celular. Cada um aperta a tecla do jogo que faz o mesmo.
 */
export function createTouchControls(scene: Phaser.Scene): void {
  const world = scene.scene.get<WorldScene>(SCENE_KEYS.world);
  const root = document.createElement('div');
  root.id = 'toque';
  // Sem isto, ao soltar o dedo o navegador ainda manda um clique de mouse no mesmo ponto. O botão E
  // já sumiu nessa hora, e o clique cairia na caixa de conversa e a fecharia (BUG-33). Começo e fim
  // vão juntos: o Phaser ignora toque cancelado e, só sem o fim, acharia o dedo ainda na tela.
  for (const type of ['contextmenu', 'touchstart', 'touchend'] as const) {
    root.addEventListener(type, (event) => event.preventDefault());
  }

  const pad = createPad();
  // O sistema às vezes tira o dedo sem avisar (captura de tela, gesto, ligação). A lista de toques diz
  // quantos ainda estão no direcional.
  const checkFinger = ({ touches }: TouchEvent): void => {
    pad.keepNewest(
      [...touches].filter(({ target }) => target instanceof Node && pad.element.contains(target)).length,
    );
  };
  const touchTypes = ['touchstart', 'touchend', 'touchcancel'] as const;
  touchTypes.forEach((type) => window.addEventListener(type, checkFinger, { capture: true, passive: true }));
  window.addEventListener('blur', pad.release);
  document.addEventListener('visibilitychange', pad.release);
  const halves = (['left', 'right'] as const).map(createHalf);
  root.append(...halves, pad.element, ...BUTTONS.map(createButton));
  document.body.append(root);

  const update = (): void => {
    const isTalking = world.talk.conversation !== null;
    // Na conversa, um toque na caixa responde; com o telescópio aberto não se anda.
    root.hidden = !isTouch || isTalking;
    const isDancing = world.dance.current !== null;
    root.classList.toggle('danca', isDancing);
    halves.forEach((half) => {
      half.hidden = !isDancing;
    });
    pad.element.hidden = world.telescope.isBusy || world.photo.isBusy || isDancing;
    if (root.hidden || pad.element.hidden) {
      pad.release();
    }
  };
  scene.events.on('update', update);
  scene.events.once('shutdown', () => {
    scene.events.off('update', update);
    touchTypes.forEach((type) => window.removeEventListener(type, checkFinger, { capture: true }));
    window.removeEventListener('blur', pad.release);
    document.removeEventListener('visibilitychange', pad.release);
    pad.release();
    root.remove();
  });
}

interface Pad {
  readonly element: HTMLElement;
  readonly release: () => void;
  /** Esquece os dedos mais antigos além de `count`. */
  readonly keepNewest: (count: number) => void;
}

function createPad(): Pad {
  const element = document.createElement('div');
  element.className = 'direcional';
  for (const direction of ['up', 'left', 'right', 'down'] as const) {
    const arrow = document.createElement('span');
    arrow.className = `tecla ${direction}`;
    arrow.append(drawIcon(ARROW_UP));
    element.append(arrow);
  }

  let pressed: Direction | null = null;
  const press = (direction: Direction | null): void => {
    if (direction === pressed) {
      return;
    }
    if (pressed) {
      sendKey('keyup', DIRECTION_KEYS[pressed]);
    }
    pressed = direction;
    if (pressed) {
      sendKey('keydown', DIRECTION_KEYS[pressed]);
    }
    element.dataset['lado'] = pressed ?? '';
  };
  const follow = ({ clientX, clientY }: PointerEvent): void => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const finger = { x: clientX - left - width / 2, y: clientY - top - height / 2 };
    press(padDirection(finger, width * DEAD_SHARE));
  };

  /** Os dedos no direcional, do mais antigo ao mais novo. Vale o mais novo. */
  let fingers: readonly PointerEvent[] = [];
  const setFingers = (next: readonly PointerEvent[]): void => {
    fingers = next;
    const newest = fingers.at(-1);
    if (newest) {
      follow(newest);
    } else {
      press(null);
    }
  };
  const release = (): void => setFingers([]);
  const keepNewest = (count: number): void => {
    if (fingers.length > count) {
      setFingers(count > 0 ? fingers.slice(-count) : []);
    }
  };
  element.addEventListener('pointerdown', (event) => {
    element.setPointerCapture(event.pointerId);
    setFingers([...fingers, event]);
  });
  element.addEventListener('pointermove', (event) => {
    setFingers(fingers.map((finger) => (finger.pointerId === event.pointerId ? event : finger)));
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    element.addEventListener(type, ({ pointerId }) => {
      setFingers(fingers.filter((finger) => finger.pointerId !== pointerId));
    });
  }
  return { element, release, keepNewest };
}

/** Metade da tela, usada na dança. Vale a hora em que o dedo encosta. */
function createHalf(side: 'left' | 'right'): HTMLElement {
  const element = document.createElement('div');
  element.className = `lado ${side}`;
  element.addEventListener('pointerdown', () => {
    sendKey('keydown', DIRECTION_KEYS[side]);
    sendKey('keyup', DIRECTION_KEYS[side]);
  });
  return element;
}

function createButton({ id, label, key, icon }: (typeof BUTTONS)[number]): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `tecla ${id}`;
  button.setAttribute('aria-label', label);
  button.append(drawIcon(icon));
  button.addEventListener('pointerdown', () => {
    sendKey('keydown', key);
    sendKey('keyup', key);
  });
  return button;
}

function sendKey(type: 'keydown' | 'keyup', { key, keyCode }: GameKey): void {
  const event = new KeyboardEvent(type, { key, bubbles: true });
  // O Phaser lê `keyCode`, que nem todo navegador aceita na criação do evento.
  Object.defineProperty(event, 'keyCode', { value: keyCode });
  window.dispatchEvent(event);
}

function drawIcon(rows: readonly string[]): SVGSVGElement {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', `0 0 ${rows[0]?.length ?? 0} ${rows.length}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute(
    'd',
    rows
      .flatMap((row, y) => [...row].map((cell, x) => (cell === '#' ? `M${x} ${y}h1v1h-1z` : '')))
      .join(''),
  );
  svg.append(path);
  return svg;
}
