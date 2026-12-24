"""Gera o som de fundo da abertura: conversas, risadas e música ao longe.

Uso, na raiz do projeto: python3 assets-src/audio/build.py (Python 3 com numpy e ffmpeg)
Tudo é sintetizado aqui, sem gravação de terceiros: as vozes são murmúrio sem palavras.
A música é um acompanhamento provisório e abafado, feito para esta cena. Não é a música do palco,
que será "Corta-Jaca" (Etapa 7).
"""
import subprocess
from pathlib import Path

import numpy as np

OUTPUT = Path(__file__).resolve().parents[2] / "public/assets/audio/largo-ao-longe.mp3"
RATE = 32_000
SECONDS = 32
SIZE = RATE * SECONDS
random = np.random.default_rng(1896)

# Vogais: os três primeiros formantes, em Hz.
VOWELS = np.array([(730, 1200, 2500), (480, 1850, 2550), (310, 2200, 2950), (500, 900, 2450), (340, 800, 2300)])


def add(track: np.ndarray, start: float, sound: np.ndarray, level: float) -> None:
    """Soma dando a volta no fim, para o som repetir sem emenda."""
    at = (int(start * RATE) + np.arange(len(sound))) % SIZE
    track[at] += sound * level


def filtered(track: np.ndarray, gain) -> np.ndarray:
    spectrum = np.fft.rfft(track)
    return np.fft.irfft(spectrum * gain(np.fft.rfftfreq(len(track), 1 / RATE)), len(track))


def syllable(pitch: float, slide: float, vowel: np.ndarray, length: float, breath: float) -> np.ndarray:
    """Harmônicos da voz com o peso dos formantes da vogal."""
    count = int(length * RATE)
    time = np.arange(count) / RATE
    frequency = pitch * (1 + slide * time / length)
    phase = 2 * np.pi * np.cumsum(frequency) / RATE
    sound = np.zeros(count)
    for harmonic in range(1, int(3400 / pitch)):
        f = harmonic * pitch
        weight = sum(g / (1 + ((f - v) / w) ** 2) for v, w, g in zip(vowel, (90, 120, 170), (1, 0.55, 0.25)))
        sound += weight / harmonic**0.4 * np.sin(harmonic * phase)
    sound += breath * random.normal(size=count)
    return sound * np.sin(np.pi * np.minimum(time / length, 1)) ** 0.7


def conversations() -> np.ndarray:
    track = np.zeros(SIZE)
    for _ in range(22):
        is_high = random.random() < 0.55
        base = random.uniform(175, 245) if is_high else random.uniform(95, 140)
        level = random.uniform(0.25, 1) ** 1.5
        time = random.uniform(0, 3)
        while time < SECONDS:
            # Uma frase, com a entonação caindo, e uma pausa para o outro falar.
            count = int(random.integers(5, 16))
            for i in range(count):
                length = random.uniform(0.09, 0.2)
                pitch = base * (1.15 - 0.25 * i / count) * random.uniform(0.94, 1.08)
                vowel = VOWELS[random.integers(5)] * (1.12 if is_high else 1)
                add(track, time, syllable(pitch, random.uniform(-0.1, 0.1), vowel, length, 0.05), level)
                time += length * random.uniform(0.85, 1.25)
            time += random.uniform(0.6, 3.2)
    return track


def laughs() -> np.ndarray:
    track = np.zeros(SIZE)
    for start in np.arange(1.5, SECONDS - 2, 3.1):
        start += random.uniform(-0.7, 0.7)
        for _ in range(int(random.integers(1, 4))):
            base, level = random.choice([150, 260, 310, 340]) * random.uniform(0.9, 1.1), random.uniform(0.5, 1)
            time, beat = start + random.uniform(0, 0.35), random.uniform(0.16, 0.21)
            count = int(random.integers(4, 9))
            for i in range(count):
                pitch = base * (1.2 - 0.4 * i / count)
                add(track, time, syllable(pitch, -0.12, VOWELS[0], beat * 0.62, 0.3), level * (1 - 0.08 * i))
                time += beat * (1 + 0.03 * i)
    return track


def pluck(pitch: float, length: float, softness: float) -> np.ndarray:
    time = np.arange(int(length * RATE)) / RATE
    return sum(np.sin(2 * np.pi * pitch * k * time) * np.exp(-time * (3 + softness * k)) / k**1.2 for k in range(1, 7))


def music() -> np.ndarray:
    """Baixo, acordes dedilhados e chocalho em dois por quatro. 16 compassos de 2 s em 32 s."""
    track = np.zeros(SIZE)
    chords = [(45, (57, 60, 64)), (50, (57, 62, 65)), (40, (56, 59, 64)), (45, (57, 60, 64))]
    note = lambda n: 440 * 2 ** ((n - 69) / 12)  # noqa: E731
    step = 0.125
    for bar in range(16):
        bass, chord = chords[bar % 4]
        for beat in (0, 1):
            time = bar * 2 + beat
            add(track, time, pluck(note(bass), 0.6, 1.5), 1)
            add(track, time + 4 * step, pluck(note(bass + 7), 0.45, 1.5), 0.8)
            for i in (1, 3, 4, 6):
                for tone in chord:
                    add(track, time + i * step, pluck(note(tone + 12), 0.25, 5), 0.11)
            for i in range(8):
                noise = random.normal(size=int(0.04 * RATE)) * np.linspace(1, 0, int(0.04 * RATE)) ** 2
                add(track, time + i * step, noise, 0.12 if i % 2 else 0.2)
    return track


def echo(track: np.ndarray, seconds: float) -> np.ndarray:
    """Praça aberta: um eco curto e difuso."""
    time = np.arange(int(seconds * RATE)) / RATE
    tail = random.normal(size=len(time)) * np.exp(-time * 6 / seconds)
    tail /= np.sqrt((tail**2).sum())
    padded = np.zeros(SIZE)
    padded[: len(tail)] = tail
    return np.fft.irfft(np.fft.rfft(track) * np.fft.rfft(padded), SIZE)


def level_of(track: np.ndarray, rms: float) -> np.ndarray:
    return track * rms / np.sqrt((track**2).mean())


def main() -> None:
    far = lambda cutoff: lambda f: (f / 110) ** 2 / (1 + (f / 110) ** 2) / (1 + (f / cutoff) ** 2)  # noqa: E731
    muffled = lambda f: 1 / (1 + (f / 650) ** 4)  # noqa: E731
    talk, laugh, band = conversations(), laughs(), music()
    mix = level_of(filtered(talk + 0.9 * echo(talk, 0.7), far(1700)), 0.075)
    mix += level_of(filtered(laugh + 0.8 * echo(laugh, 0.8), far(2200)), 0.034)
    mix += level_of(filtered(band + echo(band, 1.0), muffled), 0.05)
    mix = np.tanh(mix * 1.4) / 1.4
    mix *= 0.7 / np.abs(mix).max()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    command = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    data = (mix * 32767).astype("<i2").tobytes()
    subprocess.run([*command, "-map_metadata", "-1", "-b:a", "80k", str(OUTPUT)], input=data, check=True)


if __name__ == "__main__":
    main()
