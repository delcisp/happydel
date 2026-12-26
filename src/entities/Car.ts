import Phaser from 'phaser';
import { CAR_BEAM, CAR_SHEET } from '../config/assets';
import { CAR_ARRIVAL_MS } from '../config/opening';
import { SCENE_KEYS } from '../config/sceneKeys';
import { CAR_INSIDE_LEAD_MS } from '../config/sound';
import type { CarSoundKey } from '../data/audio';
import type { SoundScene } from '../scenes/SoundScene';

/** No quadro, a coluna do eixo do carro e a linha do chão na frente dele. */
const AXIS_X = 36;
const GROUND_Y = 94;
const BEAM_AXIS_X = 44;

const HEADLAMPS_FRAME = 3;
const TAIL_FRAME = 4;

/** Troca do balanço do motor, de 1 pixel. */
const MOVING_BOB_MS = 170;
const IDLE_BOB_MS = 420;

/** A lataria clara devolve mais luz que o chão: só parte da noite entra na cor dela. */
const NIGHT_SHARE = 0.65;

/** Com o motor ligado há este tempo, a cena está para passar para dentro. */
const INSIDE_SOUND_MS = CAR_ARRIVAL_MS - CAR_INSIDE_LEAD_MS;

/** 0 fechada, 1 entreaberta e 2 aberta. */
export type DoorFrame = 0 | 1 | 2;

/** O carro da abertura, com os sons dele. A posição é a do chão, no meio da frente. */
export class Car extends Phaser.GameObjects.Container {
  private readonly metal: Phaser.GameObjects.Image;
  private readonly tail: Phaser.GameObjects.Image;
  private readonly upper: Phaser.GameObjects.Container;
  private readonly beam: Phaser.GameObjects.Image;
  private engineMs = 0;
  private isMoving = false;
  private door: DoorFrame = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const part = (frame: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, CAR_SHEET.key, frame).setDisplayOrigin(AXIS_X, GROUND_Y);
    this.metal = part(0);
    this.tail = part(TAIL_FRAME).setVisible(false);
    this.upper = scene.add.container(0, 0, [this.metal, part(HEADLAMPS_FRAME), this.tail]);
    this.add(this.upper);
    // Fora do conjunto para ficar no chão, embaixo da Del e dos objetos do mapa.
    this.beam = scene.add
      .image(x, y, CAR_BEAM.key)
      .setDisplayOrigin(BEAM_AXIS_X, 0)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.add.existing(this);
    this.driveTo(y);
  }

  driveTo(y: number): void {
    this.setY(y).setDepth(y);
    this.beam.setY(this.y);
  }

  setDoor(frame: DoorFrame): void {
    this.metal.setFrame(frame);
    if (this.door === 0 && frame !== 0) {
      this.playSound('carro-porta-abre');
    } else if (this.door !== 0 && frame === 0) {
      this.playSound('carro-porta-fecha');
    }
    this.door = frame;
  }

  setBraking(isBraking: boolean): void {
    this.tail.setVisible(isBraking);
  }

  runEngine(elapsedMs: number, isMoving: boolean): void {
    const before = this.engineMs;
    this.engineMs += elapsedMs;
    if (isMoving && !this.isMoving) {
      this.playSound(before === 0 ? 'carro-chega' : 'carro-sai');
    }
    if (before < INSIDE_SOUND_MS && this.engineMs >= INSIDE_SOUND_MS) {
      this.playSound('carro-dentro');
    }
    this.isMoving = isMoving;
    const bob = Math.floor(this.engineMs / (isMoving ? MOVING_BOB_MS : IDLE_BOB_MS)) % 2;
    this.upper.setY(-bob);
  }

  private playSound(key: CarSoundKey): void {
    this.scene.scene.get<SoundScene>(SCENE_KEYS.sound).playCar(key);
  }

  /** Multiplica a lataria pela luz do lugar; faróis e lanternas têm luz própria. */
  setLight(color: number): void {
    const channel = (shift: number): number =>
      Math.round(255 - (255 - ((color >> shift) & 0xff)) * NIGHT_SHARE) << shift;
    this.metal.setTint(channel(16) | channel(8) | channel(0));
  }
}
