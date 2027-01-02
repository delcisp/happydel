"""Retratos da missão do monumento, 32 x 32: um por barco, na ordem de BOATS, e a estátua do alto.

Cada um mostra a pista da fala. São desenhos do jogo, feitos pela descrição, e não cópia das esculturas.
"""
import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / "assets-src/tilesets/arte"))
from base import Tela  # noqa: E402
from monumento import BRONZE, BRONZE_ACESO, Escultura, monumento  # noqa: E402

ESCURO, MARFIM = BRONZE[0], ("#b39f7d", "#e6d9b4", "#fbf4dc")


def quadro():
    t = Tela(32, 32)
    return t, Escultura(t, Tela(32, 32), BRONZE_ACESO)


def casco(e, y=24):
    """Proa vista de frente, no pé do retrato."""
    for k in range(4):
        e.membro(5 + 2 * k, y + 2 * k, 26 - 2 * k, y + 2 * k, 1.6)


def europa():
    t, e = quadro()
    for lado in (-1, 1):  # asas abertas, com as penas para baixo
        for k in range(5):
            x = 15.5 + lado * (4 + 2.4 * k)
            e.membro(x, 9 - k, x + lado * .8, 19 - 1.5 * k, 1.7, 1)
        e.membro(15.5 + lado * 3, 11, 15.5 + lado * 13, 4, 1.8, 1.2)
    e.membro(15.5, 13, 15.5, 21, 3.6, 2.6, 1)
    e.membro(15.5, 7, 15.5, 10, 2.8, 2.4)
    t.r(14, 7, 1, 1, ESCURO)
    t.r(12, 8, 2, 1, MARFIM[1])  # bico
    t.r(12, 9, 1, 1, MARFIM[0])
    casco(e)
    return t


def africa():
    t, e = quadro()
    e.membro(15.5, 8, 15.5, 11, 7, 7.5)  # pano da cabeça
    for lado in (-1, 1):
        e.membro(15.5 + lado * 7, 11, 15.5 + lado * 7.5, 21, 2.6, 2.2)
    for y in range(4, 23, 3):
        for x in (*range(6, 11), *range(21, 26)):
            if t.cheio(x, y):
                t.p(x, y, BRONZE[1])
    e.membro(15.5, 11, 15.5, 15, 4.6, 3.6)  # rosto
    for x in (13, 17):
        t.r(x, 11, 2, 1, ESCURO)
    t.r(15, 13, 2, 1, BRONZE[1])
    t.r(14, 16, 4, 1, ESCURO)
    e.membro(15.5, 3, 15.5, 1, 1.2, 1)
    casco(e)
    for lado in (-1, 1):  # presas
        for k in range(13):
            x = round(15.5 + lado * (6 + 7.5 * (k / 12) ** .6) - (lado < 0) * .5)
            y = 28 - round(k * 1.2)
            t.r(x - (k < 7), y, 2 if k < 9 else 1, 2, MARFIM[2 if lado < 0 else 1])
            t.p(x + (k < 7), y + 1, MARFIM[0])
    return t


def asia():
    import math
    t, e = quadro()
    for raio, tam in ((10.5, 3), (7.5, 3)):  # juba em mechas
        for k in range(12):
            a = math.tau * (k + (raio > 9) * .5) / 12
            e.membro(15.5 + math.cos(a) * (raio - 3), 14 + math.sin(a) * (raio - 3),
                     15.5 + math.cos(a) * raio, 14 + math.sin(a) * raio, tam, 1.4)
    for x in (9, 22):
        e.membro(x, 7, x, 7, 2)
    e.membro(15.5, 11, 15.5, 15, 5.4, 4.6)
    e.membro(13.5, 18, 17.5, 18, 2.4)  # focinho
    for x in (12, 18):
        t.r(x, 12, 2, 1, MARFIM[2])
        t.r(x, 11, 2, 1, ESCURO)
    t.r(14, 15, 4, 2, ESCURO)
    t.r(15, 17, 2, 2, ESCURO)
    t.r(12, 20, 8, 1, ESCURO)
    casco(e, 27)
    return t


def america():
    t, e = quadro()
    e.membro(9, 7, 9, 7, 3)  # menino na proa
    e.membro(9, 11, 9, 17, 2.4, 3, 1)
    e.membro(10, 12, 15, 10, 1.2, 1)
    for k in range(5):
        e.membro(3 + k, 19 + 2 * k, 27 - 2 * k, 18 + 2.4 * k, 2)
    e.membro(26, 18, 29, 11, 1.8, 1.2)
    cobra = Escultura(t, Tela(32, 32), ("#10231f", "#2c6a52", "#4f9a6c", "#8fcf86", "#e0f5b0"))
    cobra.fita([(5, 29, 1), (11, 30, 1.6), (18, 28, 1.9), (22, 24, 1.9), (17, 21.5, 1.9), (12, 22.5, 1.8),
                (13, 25, 1.7), (19, 24, 1.8), (24, 19, 1.9), (22, 14, 1.8), (19, 12, 1.9)], 0)
    cobra.membro(19, 12, 17, 12.5, 2.4, 1.8)
    t.p(18, 11, ESCURO)
    t.r(13, 13, 2, 1, "#d8605a")
    return t


def main():
    folha = Image.new("RGBA", (32 * 5, 32))
    for i, desenho in enumerate((europa, africa, asia, america)):
        t = desenho()
        t.contorna("#1b1830")
        folha.paste(t.im, (32 * i, 0))
    folha.paste(monumento().im.crop((60, 0, 92, 32)), (32 * 4, 0))
    destino = RAIZ / "public/assets/sprites/barcos/barcos-sheet.png"
    destino.parent.mkdir(parents=True, exist_ok=True)
    folha.save(destino, optimize=True)


if __name__ == "__main__":
    main()
