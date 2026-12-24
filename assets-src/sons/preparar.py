"""Prepara os sons do jogo a partir das gravações originais, que não ficam no repositório.

Uso: python3 assets-src/sons/preparar.py <pasta com os originais>
A origem e a licença de cada um estão em docs/sistemas/audio.md. Precisa de ffmpeg e numpy.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

TAXA = 44100
SAIDA = Path(__file__).resolve().parents[2] / 'public/assets/audio'
# O MP3 acrescenta silêncio nas pontas. O arquivo leva esta sobra da própria volta antes e depois do
# trecho repetido, e o jogo toca só o miolo (LOOP_START em src/data/audio.ts).
SOBRA = 0.2


def ler(arquivo, inicio=0.0, duracao=None, filtro='anull'):
    corte = ['-ss', str(inicio)] + (['-t', str(duracao)] if duracao else [])
    comando = ['ffmpeg', '-v', 'error', *corte, '-i', str(arquivo), '-af', filtro,
               '-ac', '2', '-ar', str(TAXA), '-f', 'f32le', '-']
    dados = subprocess.run(comando, capture_output=True, check=True).stdout
    return np.frombuffer(dados, np.float32).reshape(-1, 2)


def nivelar(som, db):
    """Leva o volume médio (RMS) a `db`, sem passar de -1 dB no pico."""
    ganho = 10 ** (db / 20) / np.sqrt((som ** 2).mean())
    return som * min(ganho, 10 ** (-1 / 20) / np.abs(som).max())


def fechar_volta(som, segundos, passagem):
    """O que sobra depois de `segundos` se mistura ao começo, para a repetição não ter corte."""
    n, p = round(segundos * TAXA), round(passagem * TAXA)
    volta = som[:n].copy()
    rampa = np.linspace(0, np.pi / 2, p)[:, None]
    volta[:p] = volta[:p] * np.sin(rampa) + som[n:n + p] * np.cos(rampa)
    return volta


def somar_cauda(som, segundos):
    """Na música, o fim da última nota continua soando por cima do recomeço."""
    n = round(segundos * TAXA)
    volta, cauda = som[:n].copy(), som[n:]
    volta[:len(cauda)] += cauda
    return volta


def gravar(nome, volta, taxa_mp3, canais=2):
    s = round(SOBRA * TAXA)
    som = np.concatenate([volta[-s:], volta, volta[:s]])
    comando = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(TAXA), '-ac', '2', '-i', '-',
               '-ac', str(canais), '-b:a', taxa_mp3, '-map_metadata', '-1', str(SAIDA / nome)]
    subprocess.run(comando, input=som.astype(np.float32).tobytes(), check=True)
    print(f'{nome}: {len(volta) / TAXA:.3f} s, {(SAIDA / nome).stat().st_size // 1024} KB')


def main(origem):
    SAIDA.mkdir(parents=True, exist_ok=True)

    # 80 compassos de 2 tempos a 84 por minuto.
    musica = somar_cauda(ler(origem / 'corta-jaca.wav'), 80 * 2 * 60 / 84)
    gravar('palco.mp3', nivelar(musica, -18), '112k')

    conversa = nivelar(ler(origem / 'bar.mp3', 60, 64, 'highpass=f=120'), -24)
    rua = nivelar(ler(origem / 'rua-br.mp3', 60, 64, 'highpass=f=120,lowpass=f=5000'), -32)
    n = min(len(conversa), len(rua))
    gravar('praca.mp3', fechar_volta(conversa[:n] + rua[:n], 60, 3), '80k')

    brasa = nivelar(ler(origem / 'grelha.mp3', 30, 22, 'highpass=f=150'), -24)
    gravar('churrasqueira.mp3', fechar_volta(brasa, 20, 1.5), '64k', canais=1)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
