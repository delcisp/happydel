import { VISTA_EXIT_MARGIN, VISTA_FIGURE_MARGIN, VISTA_TRANSITION_MS } from '../config/camera';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { MAX_STEP_MS } from '../config/walk';
import type { Point, Rect } from './collision';

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** Lugar que afasta a câmera: os pés da Del na `zone` mostram o `subject` inteiro. */
export interface Vista {
  readonly name: string;
  readonly zone: Rect;
  readonly subject: Rect;
}

/**
 * Pixels do canvas por pixel do mapa na vista: a metade de `canvasScale`, arredondada para cima.
 * Inteiro, para continuar nítido. Em 1x não há inteiro menor, e a vista perde nitidez.
 */
export function vistaZoom(canvasScale: number): number {
  return canvasScale > 1 ? Math.ceil(canvasScale / 2) : 0.5;
}

/**
 * O mesmo para uma vista mais próxima: três quartos de `canvasScale`, inteiro a partir de 3x. Em 1x
 * e 2x não há inteiro que sirva, e a vista perde um pouco de nitidez para não ficar longe.
 */
export function closeVistaZoom(canvasScale: number): number {
  const zoom = canvasScale * 0.75;
  return canvasScale < 3 ? zoom : Math.floor(zoom);
}

/** Entra ao pisar na zona e só sai ao passar da folga em volta dela. */
export function isVistaActive(wasActive: boolean, feet: Point, zone: Rect): boolean {
  const margin = wasActive ? VISTA_EXIT_MARGIN : 0;
  return (
    feet.x >= zone.x - margin &&
    feet.x <= zone.x + zone.width + margin &&
    feet.y >= zone.y - margin &&
    feet.y <= zone.y + zone.height + margin
  );
}

/** Andamento da passagem: 0 é a câmera normal e 1, a vista. */
export function stepVista(
  progress: number,
  isActive: boolean,
  elapsedMs: number,
  durationMs = VISTA_TRANSITION_MS,
): number {
  const step = Math.min(elapsedMs, MAX_STEP_MS) / durationMs;
  return isActive ? Math.min(progress + step, 1) : Math.max(progress - step, 0);
}

/** Câmera normal: `figure` no centro da tela, sem passar das bordas do mapa. */
export function followFrame(figure: Rect, map: Size): Rect {
  return {
    x: placeAxis(figure.x + figure.width / 2 - GAME_WIDTH / 2, GAME_WIDTH, map.width),
    y: placeAxis(figure.y + figure.height / 2 - GAME_HEIGHT / 2, GAME_HEIGHT, map.height),
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  };
}

/**
 * Câmera afastada: `subject` no centro, deslocado só o necessário para `figure` aparecer inteira.
 * Se os dois não couberem juntos, vale `figure`.
 */
export function vistaFrame(subject: Rect, figure: Rect, map: Size, zoom: number, canvas: Size): Rect {
  const width = canvas.width / zoom;
  const height = canvas.height / zoom;
  const x = keepInside(subject.x + (subject.width - width) / 2, width, figure.x, figure.width);
  const y = keepInside(subject.y + (subject.height - height) / 2, height, figure.y, figure.height);
  // Canto em pixel inteiro do canvas e do mapa: parada, a imagem não treme nem deforma.
  const step = Math.max(1, 1 / zoom);
  return {
    x: placeAxis(Math.floor(x / step) * step, width, map.width),
    y: placeAxis(Math.floor(y / step) * step, height, map.height),
    width,
    height,
  };
}

/** Quadro no meio do caminho, com partida e chegada suaves. */
export function blendFrames(from: Rect, to: Rect, progress: number): Rect {
  const share = progress * progress * (3 - 2 * progress);
  const mix = (a: number, b: number): number => a + (b - a) * share;
  return {
    x: mix(from.x, to.x),
    y: mix(from.y, to.y),
    width: mix(from.width, to.width),
    height: mix(from.height, to.height),
  };
}

function keepInside(start: number, length: number, inner: number, innerLength: number): number {
  const lowest = inner + innerLength + VISTA_FIGURE_MARGIN - length;
  const highest = inner - VISTA_FIGURE_MARGIN;
  return Math.min(Math.max(start, lowest), highest);
}

function placeAxis(start: number, length: number, mapLength: number): number {
  return Math.max(0, Math.min(start, Math.floor(mapLength - length)));
}
