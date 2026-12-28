"""Telha de barro, cores comuns e a frente do Manauara House, com portas altas."""
from PIL import Image

from base import T, Tela, sorte

BARRO = ("#5a2838", "#823b3d", "#a65043", "#c0664c", "#d98a62")
CAL = ("#a4968a", "#c8b8a4", "#efe4d0", "#f7eddc", "#fff9ec")  # parede branca
TIJOLO = ("#5a2430", "#7d3034", "#a04538", "#bd6045")  # soco e filete
LARANJA = ("#a8472c", "#cc5f30", "#e27a3e", "#f39a58")  # faixa do alto
ANIL = ("#141c48", "#1f2f74", "#2c44a0", "#4a68c8")  # portas
MADEIRA = ("#3a2232", "#5a3438", "#74463f", "#8e5b48")
LUZ = ("#e08a3e", "#ffb84f", "#ffd77a", "#fff1d0")


def telha(i, j):
    """Tile de telha capa e canal: 2 x 2 telhas, em um padrão de 4 x 4 tiles."""
    t = Tela(T, T, BARRO[1])
    for n in range(2):
        for m in range(2):
            x, y = n * 8, m * 8
            v = sorte(i * 2 + n, j * 2 + m, 23)
            meio, luz = (BARRO[2], BARRO[3]) if v < .82 else (BARRO[3], BARRO[4]) if v > .95 else (BARRO[2], BARRO[2])
            t.r(x, y, 8, 8, BARRO[1])
            t.r(x + 6, y, 1, 8, BARRO[0])
            t.r(x + 5, y + 3, 3, 1, BARRO[0])  # fim da telha de canal
            t.r(x, y, 5, 7, meio)
            t.r(x + 1, y, 2, 6, luz)
            t.r(x + 4, y, 1, 7, BARRO[1])
            t.r(x, y + 6, 5, 1, BARRO[1])
            t.r(x + 1, y + 7, 3, 1, BARRO[0])
            t.p(x, y + 6, BARRO[0])
            t.p(x + 4, y + 6, BARRO[0])
    return t.im


def escurece(im, f):
    return Image.merge("RGBA", [b.point(lambda v: round(v * f)) if k < 3 else b for k, b in enumerate(im.split())])


def porta(alto=64):
    """Folha dupla com almofadas, bandeira de vidro acesa e cercadura. 32 px de largura."""
    t, b = Tela(32, alto), Tela(32, alto)
    t.r(0, 2, 32, alto - 2, CAL[3])
    t.r(1, 0, 30, 3, CAL[4])
    t.r(0, 2, 1, alto - 2, CAL[4])
    t.r(31, 2, 1, alto - 2, CAL[1])
    t.r(13, 0, 6, 5, CAL[4])  # fecho
    t.r(13, 5, 6, 1, CAL[1])
    t.r(4, 6, 24, alto - 6, ANIL[0])
    for x, y in ((4, 6), (5, 6), (4, 7), (26, 6), (27, 6), (27, 7)):  # verga em arco abatido
        t.p(x, y, CAL[1])
    for i in range(4):  # bandeira
        x = 6 + i * 5
        b.r(x, 8, 4, 9, LUZ[1])
        b.r(x, 8, 4, 2, LUZ[0])
        b.r(x + 1, 12, 2, 4, LUZ[2])
    t.r(4, 19, 24, 2, CAL[1])
    for x in (5, 17):
        t.r(x, 21, 10, alto - 23, ANIL[2])
        t.r(x, 21, 1, alto - 23, ANIL[3])
        for k in range(3):  # vidros do alto da folha
            b.r(x + 2, 24 + k * 6, 3, 5, LUZ[1] if k else LUZ[0])
            b.r(x + 6, 24 + k * 6, 3, 5, LUZ[1] if k < 2 else LUZ[2])
        t.r(x + 2, 45, 7, alto - 50, ANIL[1])
        t.r(x + 3, 46, 6, alto - 51, ANIL[3])
        t.r(x + 3, 47, 5, alto - 53, ANIL[2])
    t.r(15, 21, 2, alto - 23, ANIL[0])
    t.r(13, 43, 1, 3, LUZ[2])
    t.r(18, 43, 1, 3, LUZ[2])
    t.r(0, alto - 9, 4, 9, TIJOLO[1])
    t.r(28, alto - 9, 4, 9, TIJOLO[1])
    t.r(2, alto - 2, 28, 2, CAL[1])  # soleira
    return t.im, b.im


def fachada(w, h, portas):
    """Fachada do Manauara House: faixa laranja no alto e `portas` portas iguais, uma por módulo."""
    m = w // portas
    t, b = Tela(w, h, CAL[2]), Tela(w, h)
    for i in range(w * h // 320):  # reboco com manchas pequenas
        x, y = int(sorte(i, 1) * w), 12 + int(sorte(i, 2) * (h - 14))
        t.r(x, y, 2 + int(sorte(i, 3) * 3), 1, CAL[3])
    # faixa do alto
    t.r(0, 0, w, 10, LARANJA[2])
    t.r(0, 0, w, 2, LARANJA[3])
    t.r(0, 6, w, 1, LARANJA[1])
    t.r(0, 9, w, 1, LARANJA[0])
    t.r(0, 10, w, 1, CAL[1])
    for y, alto, tom in ((0, 2, "#d9834c"), (2, 4, "#c46a3c"), (6, 1, "#9c4c30"), (7, 2, "#c46a3c"), (9, 1, "#7c3a2c")):
        b.r(0, y, w, alto, tom)  # iluminada: na sombra da noite o laranja viraria marrom
    # filete debaixo do espaço do letreiro
    t.r(0, 24, w, 1, CAL[4])
    t.r(0, 25, w, 2, TIJOLO[1])
    t.r(0, 27, w, 1, CAL[1])
    # soco
    t.r(0, h - 9, w, 9, TIJOLO[2])
    t.r(0, h - 9, w, 1, TIJOLO[3])
    t.r(0, h - 1, w, 1, TIJOLO[0])
    folha, luz = porta()
    for cx in range(m // 2, w, m):
        t.r(cx + 16, h - 60, 1, 51, CAL[1])  # sombra da cercadura
        t.im.alpha_composite(folha, (cx - 16, h - 64))
        b.im.alpha_composite(luz, (cx - 16, h - 64))
    return t.im, b.im
