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


def com_pausa(som, segundos):
    """Música inteira, com as pontas suavizadas e uma pausa antes de recomeçar."""
    volta = np.zeros((round(segundos * TAXA), 2), np.float32)
    p = round(0.05 * TAXA)
    rampa = np.linspace(0, 1, p)[:, None]
    volta[:len(som)] = som
    volta[:p] *= rampa
    volta[len(som) - p:len(som)] *= rampa[::-1]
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

    # Disco de 1912: só tira o ronco e um pouco do chiado. Limpar mais apagaria a flauta.
    disco = 'highpass=f=80,afftdn=nr=8:nf=-40:tn=1,lowpass=f=6000'
    musica = ler(origem / 'corta-jaca-1912.ogg', 0, 173.6, disco)
    gravar('palco.mp3', com_pausa(nivelar(musica, -18), 175), '64k', canais=1)

    violino = ler(origem / 'violino.mp3', 0, 55.5, 'highpass=f=100')
    gravar('violino.mp3', com_pausa(nivelar(violino, -18), 59), '96k', canais=1)

    rua = nivelar(ler(origem / 'rua-br.mp3', 60, 64, 'highpass=f=120'), -24)
    gravar('praca.mp3', fechar_volta(rua, 60, 3), '80k')

    # O limitador segura as batidas da pinça, que não deixariam o chiado da brasa subir.
    pinca = 'highpass=f=150,volume=14dB,alimiter=limit=0.35:attack=2:release=60:level=0'
    brasa = nivelar(ler(origem / 'grelha.mp3', 30, 22, pinca), -24)
    gravar('churrasqueira.mp3', fechar_volta(brasa, 20, 1.5), '64k', canais=1)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
