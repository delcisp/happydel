import { OPEN_CUTOFF } from '../config/sound';
import type { SoundData } from '../systems/soundMix';

/** Os arquivos têm uma sobra antes e depois da volta: ver `assets-src/sons/preparar.py`. */
export const LOOP_START = 0.2;

/** Sons do Largo, todos em repetição. Origem e licença de cada um em `docs/sistemas/audio.md`. */
export const SOUNDS: readonly SoundData[] = [
  {
    // Bem baixo, abaixo de todos os outros, a pedido da Delciane em 24/12/2026.
    key: 'som-praca',
    path: 'assets/audio/praca.mp3',
    loopSeconds: 60,
    level: { volume: 0.1, cutoff: OPEN_CUTOFF },
  },
  {
    // "Corta-Jaca", de Chiquinha Gonzaga: baixo e abafado de longe, inteiro perto do palco.
    key: 'som-palco',
    path: 'assets/audio/palco.mp3',
    loopSeconds: 175,
    point: 'palco',
    near: { distance: 160, volume: 0.8, cutoff: OPEN_CUTOFF },
    far: { distance: 1600, volume: 0.16, cutoff: 500 },
  },
  {
    key: 'som-violino',
    path: 'assets/audio/violino.mp3',
    loopSeconds: 59,
    point: 'violinista',
    near: { distance: 60, volume: 0.6, cutoff: OPEN_CUTOFF },
    far: { distance: 480, volume: 0, cutoff: 1500 },
  },
  {
    key: 'som-churrasqueira',
    path: 'assets/audio/churrasqueira.mp3',
    loopSeconds: 20,
    point: 'barraca_churrasquinho',
    near: { distance: 40, volume: 0.2, cutoff: OPEN_CUTOFF },
    far: { distance: 260, volume: 0, cutoff: 3000 },
  },
];
