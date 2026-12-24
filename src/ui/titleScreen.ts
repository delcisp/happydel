import type Phaser from 'phaser';
import { DEL_SHEET, TITLE_BACKGROUND } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/display';
import { hexToNumber, PALETTE } from '../config/palette';
import { sheetFrame } from '../systems/walk';
import { createControlsPanel } from './controlsPanel';
import { addPixelText, PIXEL_TEXT_CAP_TOP } from './pixelFont';
import { addPrivacyLink } from './privacyLink';
import { addClickZone, createKeyCap, fillPlate } from './shapes';
import { addTitleLogo } from './titleLogo';

const CENTER_X = GAME_WIDTH / 2;
const MARGIN = 8;
const TAGLINE_Y = 23;
const LOGO_Y = 37;
const SUBTITLE_Y = 101;
const PHRASE_Y = 115;
const BUTTON = { x: CENTER_X - 58, y: 143, width: 116, height: 26 } as const;
const CONTROLS_Y = 177;
const FOOTER_Y = GAME_HEIGHT - 14;
const SPACED_LETTERS = 2;

const DEL_FEET_Y = 266;
/** Cor da luz sobre a Del, igual à do calçamento em volta. */
const DEL_LIGHT = 0xc9b2ae;
const BREATH_MS = 500;
const HEART_MS = 700;

/** Desenhos pequenos que a fonte não tem. */
const STAR = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'];
const SPARK = ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'];
const HEART = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
const PLAY = ['##......', '####....', '######..', '########', '########', '######..', '####....', '##......'];
const ENTER = ['......#', '......#', '..#...#', '.##...#', '#######', '.##....', '..#....'];
const GAMEPAD = ['.###...###.', '###########', '##.#####.##', '#...###.#.#', '##.#####.##', '###########', '####...####', '.##.....##.'];

/** Desenha a tela inicial em `scene` e chama `onStart` uma vez quando o jogador inicia. */
export function createTitleScreen(scene: Phaser.Scene, onStart: () => void): void {
  scene.add.image(0, 0, TITLE_BACKGROUND.key).setOrigin(0);
  addDel(scene);

  const tagline = addSpacedText(scene, TAGLINE_Y, 'SUA PEQUENA GRANDE AVENTURA', PALETTE.lampLight);
  addShape(scene, STAR, tagline.left - 13, TAGLINE_Y, PALETTE.lampLight);
  addShape(scene, STAR, tagline.right + 6, TAGLINE_Y, PALETTE.lampLight);

  const logo = addTitleLogo(scene, CENTER_X, LOGO_Y);
  addHeart(scene, logo.x + logo.width + 1, LOGO_Y - 5);

  addSpacedText(scene, SUBTITLE_Y, 'UMA NOITE NO CENTRO DE MANAUS', PALETTE.whiteLight);
  addCenteredText(scene, PHRASE_Y, 'Tem música no ar, amigos na praça', PALETTE.whiteLight);
  addCenteredText(scene, PHRASE_Y + 12, 'e uma noite inteira esperando por você.', PALETTE.whiteLight);

  addShape(scene, SPARK, MARGIN, FOOTER_Y, PALETTE.lampLight);
  addShadowText(scene, MARGIN + 12, FOOTER_Y, 'Feito de pixels & boas memórias', PALETTE.whiteLight);
  const ending = addShadowText(scene, 0, FOOTER_Y, 'APERTE PLAY. SINTA-SE EM CASA.', PALETTE.whiteLight);
  ending.setX(GAME_WIDTH - MARGIN - ending.width);
  addShadowText(scene, MARGIN, MARGIN, 'Mapa: © OpenStreetMap', PALETTE.stoneLight);
  addPrivacyLink(scene);

  let started = false;
  const start = (): void => {
    if (!started && !controls.isOpen()) {
      started = true;
      onStart();
    }
  };
  addPlayButton(scene, start);
  addControlsLink(scene, () => controls.open());
  // Por último, para ficar na frente dos botões e receber o clique antes deles.
  const controls = createControlsPanel(scene);
  // Com os controles abertos, a primeira tecla Enter só fecha o painel.
  scene.input.keyboard?.on('keydown-ENTER', (event: KeyboardEvent) => {
    if (event.repeat) {
      return;
    }
    if (controls.isOpen()) {
      controls.close();
    } else {
      start();
    }
  });
}

/** A Del de costas, respirando, com a sombra no chão. */
function addDel(scene: Phaser.Scene): void {
  const frameAt = (idleMs: number): number =>
    sheetFrame({ x: 0, y: 0, direction: 'up', isWalking: false, walkedPx: 0, idleMs });
  scene.add.ellipse(CENTER_X, DEL_FEET_Y - 2, 24, 7, hexToNumber(PALETTE.nightSky), 0.5);
  const del = scene.add
    .sprite(CENTER_X, DEL_FEET_Y, DEL_SHEET.key, frameAt(0))
    .setOrigin(0.5, 1)
    .setTint(DEL_LIGHT);
  let idleMs = 0;
  scene.time.addEvent({
    delay: BREATH_MS,
    loop: true,
    callback: () => {
      idleMs += BREATH_MS;
      del.setFrame(frameAt(idleMs));
    },
  });
}

function addPlayButton(scene: Phaser.Scene, onPress: () => void): void {
  const { x, y, width, height } = BUTTON;
  const face = scene.add.graphics();
  const paint = (color: string): void => {
    face.clear();
    fillPlate(face, x - 1, y + 1, width + 2, height + 3, PALETTE.delHair);
    fillPlate(face, x, y, width, height, PALETTE.whiteLight);
    fillPlate(face, x + 2, y + 2, width - 4, height - 4, color);
  };
  paint(PALETTE.titlePink);

  addShape(scene, PLAY, x + 15, y + 9, PALETTE.delHair);
  // Em dobro para o botão chamar primeiro: é a única palavra ampliada do jogo.
  const label = addPixelText(scene, 0, y + 6 - PIXEL_TEXT_CAP_TOP * 2, 'Jogar', PALETTE.delHair);
  label.setScale(2).setX(Math.round(CENTER_X - label.width / 2) + 2);
  addShape(scene, ENTER, x + width - 20, y + 10, PALETTE.uiWine);

  addClickZone(scene, x, y, width, height, onPress)
    .on('pointerover', () => paint(PALETTE.lampLight))
    .on('pointerout', () => paint(PALETTE.titlePink));
}

function addControlsLink(scene: Phaser.Scene, onPress: () => void): void {
  const key = createKeyCap(scene, 0, 0, 'C');
  const label = addShadowText(scene, 0, CONTROLS_Y, 'Controles', PALETTE.whiteLight);
  const width = 16 + label.width + 5 + key.width;
  const x = Math.round(CENTER_X - width / 2);
  addShape(scene, GAMEPAD, x, CONTROLS_Y, PALETTE.whiteLight);
  label.setX(x + 16);
  key.container.setPosition(x + 16 + label.width + 5, CONTROLS_Y - 2);

  addClickZone(scene, x - 4, CONTROLS_Y - 5, width + 8, 18, onPress);
}

function addHeart(scene: Phaser.Scene, x: number, y: number): void {
  const heart = scene.add.container(0, 0, [
    addShape(scene, HEART, x + 1, y + 2, PALETTE.uiWine),
    addShape(scene, HEART, x, y, PALETTE.titlePink),
  ]);
  scene.time.addEvent({
    delay: HEART_MS,
    loop: true,
    callback: () => heart.setY(heart.y === 0 ? -1 : 0),
  });
}

/** Texto com sombra de 1 pixel. `y` é o topo das maiúsculas. */
function addShadowText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  color: string,
): Phaser.GameObjects.BitmapText {
  return addPixelText(scene, x, y - PIXEL_TEXT_CAP_TOP, text, color).setDropShadow(
    1,
    1,
    hexToNumber(PALETTE.delHair),
    1,
  );
}

function addCenteredText(scene: Phaser.Scene, y: number, text: string, color: string): void {
  const label = addShadowText(scene, 0, y, text, color);
  label.setX(Math.round(CENTER_X - label.width / 2));
}

/** Linha centralizada com as letras afastadas. */
function addSpacedText(
  scene: Phaser.Scene,
  y: number,
  text: string,
  color: string,
): { left: number; right: number } {
  const label = addShadowText(scene, 0, y, text, color).setLetterSpacing(SPACED_LETTERS);
  const left = Math.round(CENTER_X - label.width / 2);
  label.setX(left);
  return { left, right: left + Math.round(label.width) };
}

/** Pinta um desenho de texto, um pixel por `#`. */
function addShape(
  scene: Phaser.Scene,
  rows: readonly string[],
  x: number,
  y: number,
  color: string,
): Phaser.GameObjects.Graphics {
  const graphics = scene.add.graphics().fillStyle(hexToNumber(color));
  rows.forEach((row, rowIndex) => {
    [...row].forEach((cell, column) => {
      if (cell === '#') {
        graphics.fillRect(x + column, y + rowIndex, 1, 1);
      }
    });
  });
  return graphics;
}
