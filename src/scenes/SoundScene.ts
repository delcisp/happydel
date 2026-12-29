import Phaser from 'phaser';
import { LARGO_MAP } from '../config/assets';
import { SCENE_KEYS } from '../config/sceneKeys';
import { LIMITER, MUTE_EASE_S } from '../config/sound';
import {
  EFFECTS,
  FOOTSTEPS,
  LOOP_START,
  SOUNDS,
  STAGE_KEY,
  VIOLIN_KEY,
  type EffectKey,
} from '../data/audio';
import { STAGE_BEATS } from '../data/stageBeats';
import { VIOLIN_PULSES } from '../data/violinPulses';
import { danceClock } from '../systems/danceClock';
import type { Footstep } from '../systems/footsteps';
import { findPoint, readPoints } from '../systems/mapObjects';
import type { Point } from '../systems/collision';
import {
  easeLevel,
  soundLevel,
  type HeardLevel,
  type Listener,
  type SoundData,
} from '../systems/soundMix';
import type { DebugSound } from '../types/debug';
import { createSoundIcon } from '../ui/soundIcon';
import type { EndingScene } from './EndingScene';
import { keepSoundAwake } from './keepSoundAwake';
import type { OpeningScene } from './OpeningScene';
import { useScreenCamera } from './screenCamera';
import type { WorldScene } from './WorldScene';

const LOOP_MARKER = 'volta';
/** Filtro de um som que está começando. */
const START_CUTOFF = 500;
/** Abaixo disto ninguém ouve: o som pode parar sem estalo. */
const SILENT_VOLUME = 0.001;

interface Channel {
  readonly data: SoundData;
  readonly source: Point | null;
  readonly sound: Phaser.Sound.WebAudioSound;
  readonly filter: BiquadFilterNode;
  level: HeardLevel;
}

/**
 * Os sons do Largo, por cima de todas as cenas, da abertura ao fim: assim a música não recomeça quando
 * a abertura dá lugar ao jogo. Os arquivos chegam em segundo plano, e o jogo funciona sem eles.
 */
export class SoundScene extends Phaser.Scene {
  private readonly channels: Channel[] = [];
  /** Os que tocam uma vez só: os efeitos e os passos. */
  private readonly oneShots = new Map<string, Phaser.Sound.WebAudioSound>();
  private readonly played: Record<string, number> = {};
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
        this.easeMute();
        showIcon(this.isMuted);
      }
    });

    const manager = this.sound;
    // Navegador sem Web Audio: o jogo segue mudo.
    if (!(manager instanceof Phaser.Sound.WebAudioSoundManager)) {
      return;
    }
    keepSoundAwake(this.game, manager);
    addLimiter(manager);
    const map = this.make.tilemap({ key: LARGO_MAP.key });
    const points = readPoints(map.getObjectLayer(LARGO_MAP.objectLayers.points)?.objects ?? []);
    for (const data of SOUNDS) {
      const source = 'point' in data ? findPoint(points, data.point) : null;
      this.loadSound(data, () => this.channels.push(openChannel(manager, data, source)));
    }
    for (const [key, path] of Object.entries(EFFECTS)) {
      this.loadSound({ key, path }, () => this.oneShots.set(key, addOneShot(manager, key)));
    }
    this.loadSound(FOOTSTEPS, () => {
      const { key, start, sliceSeconds, slices } = FOOTSTEPS;
      const steps = addOneShot(manager, key);
      for (let slice = 0; slice < slices; slice++) {
        const name = String(slice);
        steps.addMarker({ name, start: start + slice * sliceSeconds, duration: sliceSeconds });
      }
      this.oneShots.set(key, steps);
    });
    this.load.start();
  }

  override update(): void {
    // Sem foco o som congela, mas o jogo segue: na volta, um som de uma vez só chegaria atrasado.
    if (this.sound.gameLostFocus) {
      this.oneShots.forEach((sound) => sound.stop());
    }
    const listener = this.listener();
    const { rawDelta } = this.game.loop;
    if (!listener) {
      this.quiet(rawDelta);
      return;
    }
    for (const channel of this.channels) {
      const { data, source, sound, filter } = channel;
      if (!sound.isPlaying && !sound.isPaused) {
        sound.play(LOOP_MARKER);
      }
      channel.level = easeLevel(channel.level, soundLevel(data, source, listener), rawDelta);
      // Um som mono perde 3 dB em cada lado ao passar no centro do `pannerNode`: a raiz de 2 devolve.
      sound.setVolume(channel.level.volume * (source ? Math.SQRT2 : 1)).setPan(channel.level.pan);
      filter.frequency.value = channel.level.cutoff;
    }
  }

  /** Fim do jogo: os sons baixam até parar, e recomeçam do início na próxima abertura. */
  private quiet(elapsedMs: number): void {
    for (const channel of this.channels) {
      const { sound } = channel;
      if (!sound.isPlaying) {
        continue;
      }
      channel.level = easeLevel(channel.level, { ...channel.level, volume: 0 }, elapsedMs);
      sound.setVolume(channel.level.volume * (channel.source ? Math.SQRT2 : 1));
      if (channel.level.volume < SILENT_VOLUME) {
        channel.level = { ...channel.level, volume: 0 };
        sound.stop();
      }
    }
  }

  playEffect(key: EffectKey): void {
    this.playOnce(key, (sound) => sound.play());
  }

  playFootstep({ slice, volume }: Footstep): void {
    this.playOnce(FOOTSTEPS.key, (sound) => sound.play(String(slice), { volume }));
  }

  /** Relógio de quem toca e dança no palco. */
  get danceMs(): number {
    return this.musicClock(STAGE_KEY, STAGE_BEATS);
  }

  /** Relógio do arco do violinista: na pausa da música, ele para. */
  get violinMs(): number {
    return this.musicClock(VIOLIN_KEY, VIOLIN_PULSES);
  }

  getState(): DebugSound {
    const manager = this.sound;
    return {
      contextState:
        manager instanceof Phaser.Sound.WebAudioSoundManager ? manager.context.state : null,
      isMuted: this.isMuted,
      channels: this.channels.map(({ data, sound, level }) => ({
        key: data.key,
        isPlaying: sound.isPlaying,
        ...level,
      })),
      played: { ...this.played },
    };
  }

  /** Segue a música; sem ela, ou com o som que o navegador não ligou, o relógio do jogo. */
  private musicClock(key: string, beats: readonly number[]): number {
    const music = this.channels.find(({ data }) => data.key === key)?.sound;
    // Com o contexto suspenso, a música consta como tocando, mas não sai do lugar.
    const isOn =
      this.sound instanceof Phaser.Sound.WebAudioSoundManager && this.sound.context.state === 'running';
    // `seek` conta a partir do começo da volta.
    return isOn && music?.isPlaying === true ? danceClock(music.seek, beats) : this.time.now;
  }

  /** Cada som entra quando chega, sem esperar os outros. */
  private loadSound({ key, path }: { key: string; path: string }, onReady: () => void): void {
    this.load.once(`filecomplete-audio-${key}`, onReady);
    this.load.audio(key, path);
  }

  /** O que ainda não chegou só não toca. */
  private playOnce(key: string, play: (sound: Phaser.Sound.WebAudioSound) => void): void {
    const sound = this.oneShots.get(key);
    if (sound && !this.sound.gameLostFocus) {
      play(sound);
      this.played[key] = (this.played[key] ?? 0) + 1;
    }
  }

  /** O `setMute` do Phaser corta a onda no meio, e isso estala. */
  private easeMute(): void {
    if (this.sound instanceof Phaser.Sound.WebAudioSoundManager) {
      const { context, masterMuteNode } = this.sound;
      const volume = this.isMuted ? 0 : 1;
      masterMuteNode.gain.setTargetAtTime(volume, context.currentTime, MUTE_EASE_S);
    }
  }

  /** De onde se ouve agora; `null` na tela inicial e quando o jogo acaba. */
  private listener(): Listener | null {
    if (this.scene.isActive(SCENE_KEYS.world)) {
      return this.scene.get<WorldScene>(SCENE_KEYS.world).listener;
    }
    if (this.scene.isActive(SCENE_KEYS.opening)) {
      return this.scene.get<OpeningScene>(SCENE_KEYS.opening).listener;
    }
    if (this.scene.isActive(SCENE_KEYS.ending)) {
      return this.scene.get<EndingScene>(SCENE_KEYS.ending).listener;
    }
    return null;
  }
}

/** Entre todos os sons e a saída. Abaixo do limiar, nada muda de volume. */
function addLimiter({ context, masterVolumeNode }: Phaser.Sound.WebAudioSoundManager): void {
  const limiter = new DynamicsCompressorNode(context, LIMITER);
  // Pela norma do Web Audio, o compressor devolve 0,6 da redução que faria em 0 dB; aqui ela é desfeita.
  const reduction = LIMITER.threshold * (1 - 1 / LIMITER.ratio);
  const level = new GainNode(context, { gain: 10 ** ((reduction * 0.6) / 20) });
  masterVolumeNode.disconnect();
  masterVolumeNode.connect(limiter).connect(level).connect(context.destination);
}

/** Vai direto à saída, sem direção: o `pannerNode` tiraria 3 dB. */
function addOneShot(
  manager: Phaser.Sound.WebAudioSoundManager,
  key: string,
): Phaser.Sound.WebAudioSound {
  const sound = manager.add(key);
  sound.volumeNode.disconnect();
  sound.volumeNode.connect(manager.destination);
  return sound;
}

/** Som já em condição de tocar, em silêncio, com o filtro entre o volume e o lado de onde ele vem. */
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
  const { pannerNode } = sound;
  if (source && pannerNode) {
    // O Phaser deixa outro nó, estéreo, ligado aqui: sem fixar em mono, o volume mudaria em 3 dB.
    pannerNode.channelCount = 1;
    pannerNode.channelCountMode = 'explicit';
    filter.connect(pannerNode);
  } else {
    // Sem direção, a gravação segue em estéreo.
    filter.connect(destination);
  }
  sound.addMarker({
    name: LOOP_MARKER,
    start: LOOP_START,
    duration: data.loopSeconds,
    config: { loop: true, volume: 0 },
  });
  return { data, source, sound, filter, level: { volume: 0, cutoff: START_CUTOFF, pan: 0 } };
}
