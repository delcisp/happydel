import Phaser from 'phaser';
import { LARGO_MAP } from '../config/assets';
import { SCENE_KEYS } from '../config/sceneKeys';
import type { SoundLevel } from '../config/sound';
import { LOOP_START, SOUNDS } from '../data/audio';
import { findPoint, readPoints } from '../systems/mapObjects';
import type { Point } from '../systems/collision';
import { easeLevel, soundLevel, type Listener, type SoundData } from '../systems/soundMix';
import type { DebugSound } from '../types/debug';
import { createSoundIcon } from '../ui/soundIcon';
import type { OpeningScene } from './OpeningScene';
import { useScreenCamera } from './screenCamera';
import type { WorldScene } from './WorldScene';

const LOOP_MARKER = 'volta';
/** Filtro de um som que está começando. */
const START_CUTOFF = 500;

interface Channel {
  readonly data: SoundData;
  readonly source: Point | null;
  readonly sound: Phaser.Sound.WebAudioSound;
  readonly filter: BiquadFilterNode;
  level: SoundLevel;
}

/**
 * Os sons do Largo, por cima de todas as cenas, do título ao fim: assim a música não recomeça quando
 * a abertura dá lugar ao jogo. Os arquivos chegam em segundo plano, e o jogo funciona sem eles.
 */
export class SoundScene extends Phaser.Scene {
  private readonly channels: Channel[] = [];
  /** Guardado aqui: `sound.mute` só muda de valor um instante depois. */
  private isMuted = false;

  constructor() {
    super(SCENE_KEYS.sound);
  }

  create(): void {
    useScreenCamera(this);
    const showIcon = createSoundIcon(this);
    this.input.keyboard?.on('keydown-M', (event: KeyboardEvent) => {
      if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
        this.isMuted = !this.isMuted;
        this.sound.setMute(this.isMuted);
        showIcon(this.isMuted);
      }
    });

    const manager = this.sound;
    // Navegador sem Web Audio: o jogo segue mudo.
    if (!(manager instanceof Phaser.Sound.WebAudioSoundManager)) {
      return;
    }
    const map = this.make.tilemap({ key: LARGO_MAP.key });
    const points = readPoints(map.getObjectLayer(LARGO_MAP.objectLayers.points)?.objects ?? []);
    for (const data of SOUNDS) {
      const source = 'point' in data ? findPoint(points, data.point) : null;
      // Cada som entra quando chega, sem esperar os outros.
      this.load.once(`filecomplete-audio-${data.key}`, () => {
        this.channels.push(openChannel(manager, data, source));
      });
      this.load.audio(data.key, data.path);
    }
    this.load.start();
  }

  override update(): void {
    const listener = this.listener();
    if (!listener) {
      return;
    }
    const { rawDelta } = this.game.loop;
    for (const channel of this.channels) {
      const { data, source, sound, filter } = channel;
      if (!sound.isPlaying && !sound.isPaused) {
        sound.play(LOOP_MARKER);
      }
      channel.level = easeLevel(channel.level, soundLevel(data, source, listener), rawDelta);
      sound.setVolume(channel.level.volume);
      filter.frequency.value = channel.level.cutoff;
    }
  }

  getState(): DebugSound {
    return {
      isMuted: this.isMuted,
      channels: this.channels.map(({ data, sound, level }) => ({
        key: data.key,
        isPlaying: sound.isPlaying,
        ...level,
      })),
    };
  }

  /** De onde se ouve agora; `null` na tela inicial, que não tem som. */
  private listener(): Listener | null {
    if (this.scene.isActive(SCENE_KEYS.world)) {
      return this.scene.get<WorldScene>(SCENE_KEYS.world).listener;
    }
    if (this.scene.isActive(SCENE_KEYS.opening)) {
      return this.scene.get<OpeningScene>(SCENE_KEYS.opening).listener;
    }
    return null;
  }
}

/** Som já em condição de tocar, em silêncio, com o filtro entre o volume dele e a saída. */
function openChannel(
  manager: Phaser.Sound.WebAudioSoundManager,
  data: SoundData,
  source: Point | null,
): Channel {
  const { context, destination } = manager;
  const sound = manager.add(data.key);
  const filter = context.createBiquadFilter();
  sound.volumeNode.disconnect();
  sound.volumeNode.connect(filter);
  filter.connect(destination);
  sound.addMarker({
    name: LOOP_MARKER,
    start: LOOP_START,
    duration: data.loopSeconds,
    config: { loop: true, volume: 0 },
  });
  return { data, source, sound, filter, level: { volume: 0, cutoff: START_CUTOFF } };
}
