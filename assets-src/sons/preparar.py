"""Prepara os sons do jogo a partir das gravações originais, que não ficam no repositório.

Uso: python3 assets-src/sons/preparar.py <pasta com os originais> [largo] [carro] [passos] [acao] [silencio]
Sem dizer o grupo, prepara todos.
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
# Formato de passos.mp3, combinado com o código: silêncio de MARGEM e depois uma fatia por passo.
MARGEM = 0.1
FATIA = 0.4


def ler(arquivo, inicio=0.0, duracao=None, filtro='anull', canais=2):
    corte = ['-ss', str(inicio)] + (['-t', str(duracao)] if duracao else [])
    comando = ['ffmpeg', '-v', 'error', *corte, '-i', str(arquivo), '-af', filtro,
               '-ac', str(canais), '-ar', str(TAXA), '-f', 'f32le', '-']
    dados = subprocess.run(comando, capture_output=True, check=True).stdout
    return np.frombuffer(dados, np.float32).reshape(-1, canais)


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


def trecho(som, inicio, fim, entrada, saida, ganho):
    """Um pedaço da gravação, com entrada e saída suaves."""
    parte = som[round(inicio * TAXA):round(fim * TAXA)] * ganho
    e, s = round(entrada * TAXA), round(saida * TAXA)
    parte[:e] *= np.linspace(0, 1, e)[:, None]
    parte[-s:] *= np.linspace(1, 0, s)[:, None]
    return parte


def ponderar(som):
    """A curva K da norma BS.1770: pesa as frequências como o ouvido."""
    f = np.fft.rfftfreq(len(som), 1 / TAXA)
    z = np.exp(-2j * np.pi * f / TAXA)

    def filtro(frequencia, q, b):
        k = np.tan(np.pi * frequencia / TAXA)
        a0 = 1 + k / q + k * k
        b0, b1, b2 = b(k, q)
        cima = b0 + b1 * z + b2 * z * z
        return cima / (a0 + 2 * (k * k - 1) * z + (1 - k / q + k * k) * z * z)

    vh, vb = 10 ** (3.99984 / 20), 10 ** (3.99984 / 20 * 0.49967)
    agudos = filtro(1681.97, 0.70718, lambda k, q: (
        vh + vb * k / q + k * k, 2 * (k * k - vh), vh - vb * k / q + k * k))
    graves = filtro(38.1355, 0.50033, lambda k, q: (1, -2, 1))
    return np.fft.irfft(np.fft.rfft(som, axis=0) * (agudos * graves)[:, None], len(som), axis=0)


def fatiar_passos(som, ataques, pico):
    """Um passo por fatia, todos com o mesmo volume para o ouvido; o mais alto chega a `pico` dB."""
    fatia = round(FATIA * TAXA)
    passos = []
    for ataque in ataques:
        # O ataque fica 10 ms depois do começo da fatia. O rabo some até 0,33 s.
        passo = np.zeros((fatia, 1), np.float32)
        corte = trecho(som, ataque - 0.01, ataque + 0.32, 0.005, 0.17, 1)
        passo[:len(corte)] = corte
        passos.append(passo / np.sqrt((ponderar(passo) ** 2).sum()))
    tira = np.concatenate([np.zeros((round(MARGEM * TAXA), 1)), *passos])
    return tira * 10 ** (pico / 20) / np.abs(tira).max()


def gravar(nome, volta, taxa_mp3, canais=2, repete=True):
    s = round(SOBRA * TAXA)
    som = np.concatenate([volta[-s:], volta, volta[:s]]) if repete else volta
    comando = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(TAXA),
               '-ac', str(volta.shape[1]), '-i', '-',
               '-ac', str(canais), '-b:a', taxa_mp3, '-map_metadata', '-1', str(SAIDA / nome)]
    subprocess.run(comando, input=som.astype(np.float32).tobytes(), check=True)
    print(f'{nome}: {len(volta) / TAXA:.3f} s, {(SAIDA / nome).stat().st_size // 1024} KB')


def largo(origem):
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


def carro(origem):
    # Os ganhos já deixam cada som no volume aprovado: no jogo, volume 1.
    rua = ler(origem / 'carro-rua.mp3', filtro='highpass=f=60', canais=1)
    dentro = ler(origem / 'carro-dentro.mp3', filtro='highpass=f=35', canais=1)
    batida = trecho(rua, 4.38, 5.05, 0.01, 0.25, 1)
    sons = {
        'carro-chega.mp3': trecho(rua, 36.0, 39.9, 1.5, 0.6, 2.2),
        'carro-dentro.mp3': trecho(dentro, 40.4, 44.8, 0.5, 0.8, 0.9),
        'carro-porta-abre.mp3': trecho(dentro, 0.45, 1.6, 0.02, 0.2, 0.5),
        'carro-porta-fecha.mp3': batida * 0.25 / np.abs(batida).max(),
        'carro-sai.mp3': trecho(rua, 22.4, 27.4, 0.25, 2.2, 3.0),
    }
    for nome, som in sons.items():
        gravar(nome, som, '64k', canais=1, repete=False)


def passos(origem):
    # O momento do ataque dos oito passos escolhidos na gravação, em segundos.
    ataques = [3.033, 5.022, 7.527, 8.893, 11.317, 17.934, 19.287, 21.962]
    som = ler(origem / 'passos.mp3', filtro='highpass=f=100', canais=1)
    gravar('passos.mp3', fatiar_passos(som, ataques, -6), '64k', canais=1, repete=False)


def nota(frequencia, segundos):
    """Onda triangular que some aos poucos, como nos jogos antigos."""
    t = np.arange(round(segundos * TAXA)) / TAXA
    onda = 2 / np.pi * np.arcsin(np.sin(2 * np.pi * frequencia * t))
    return (onda * np.exp(-4 * t / segundos))[:, None]


def no_volume(som, db):
    """Tira o silêncio do começo, apaga a ponta e deixa os 50 ms mais fortes em `db`."""
    ataque = np.argmax(np.abs(som) > 0.03 * np.abs(som).max())
    som = som[max(ataque - round(0.004 * TAXA), 0):].copy()
    ponta = round(0.04 * TAXA)
    som[-ponta:] *= np.linspace(1, 0, ponta)[:, None]
    janela = round(0.05 * TAXA)
    potencia = np.convolve(som[:, 0] ** 2, np.ones(janela) / janela, 'same').max()
    return som * 10 ** (db / 20) / np.sqrt(potencia)


def acao(origem):
    # Os volumes são os das amostras escolhidas: no jogo, volume 1.
    notas = np.concatenate([nota(660, 0.07), nota(880, 0.16)])
    gravar('conversa.mp3', no_volume(notas, -29), '64k', canais=1, repete=False)
    botao = ler(origem / 'camera.mp3', 0.93, 0.35, canais=1)
    gravar('postal.mp3', no_volume(botao, -32), '64k', canais=1, repete=False)


def silencio(origem):
    # Só mantém o iPhone no modo de mídia: ver src/scenes/keepSoundAwake.ts.
    gravar('silencio.mp3', np.zeros((TAXA, 1), np.float32), '32k', canais=1, repete=False)


GRUPOS = {'largo': largo, 'carro': carro, 'passos': passos, 'acao': acao, 'silencio': silencio}


def main(origem, grupos):
    SAIDA.mkdir(parents=True, exist_ok=True)
    for grupo in grupos or GRUPOS:
        GRUPOS[grupo](origem)


if __name__ == '__main__':
    main(Path(sys.argv[1]), sys.argv[2:])
