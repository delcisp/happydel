/**
 * Onde cada amigo fica em relação ao ponto `foto`, na frente do banco: dois sentados, um de cada lado da
 * Del, e dois em pé atrás.
 */
export const FRIEND_SPOTS: readonly { readonly x: number; readonly y: number; readonly isSeated: boolean }[] = [
  { x: -21, y: -8, isSeated: true },
  { x: 21, y: -8, isSeated: true },
  { x: -11, y: -28, isSeated: false },
  { x: 11, y: -28, isSeated: false },
];
/** Do ponto `foto` até os pés da Del sentada. */
export const SEAT_ABOVE = 8;

/** Onde a Del aparece quando a tela clareia, abaixo do lugar dela. */
export const ARRIVAL_BELOW = 20;

/** Tempo da tela escurecendo, e depois clareando na praça. */
export const PLACE_CHANGE_MS = 500;

/** Quem está parado até esta distância de onde a câmera fica pode ser chamado para tirar a foto. */
export const HELPER_RANGE = 200;

/** Distância entre os pés para falar com quem tira a foto. */
export const HELPER_DISTANCE = 44;

/** Distância do lugar marcado em que o jogo ajeita a Del nele, e a velocidade disso, por segundo. */
export const SPOT_DISTANCE = 12;
export const SPOT_SPEED = 80;

/** Todo mundo no lugar: a câmera do jogo se aproxima, e então vem o clarão. */
export const POSE_MS = 1100;
export const FLASH_MS = 260;
/** Do clarão até a pessoa avisar que ficou pronta. */
export const DEVELOP_MS = 1100;

/** Velocidade de quem vai tirar a foto; os outros figurantes andam mais devagar. */
export const HELPER_SPEED = 60;

/** A foto subindo na tela, e a imagem que aparece no papel. */
export const PHOTO_OPEN_MS = 450;
export const PHOTO_REVEAL_MS = 1400;

/** Até esta distância do lugar da foto valem a câmera de perto e a tecla E sem os amigos. */
export const SQUARE_RANGE = 400;
