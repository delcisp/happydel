"""Objetos da praça: árvore, banco, lixeira, poste e mesa."""
import math

from PIL import Image

from base import Peca, Tela, rgba, sorte
from barracas import TABUA, copo
from casario import LUZ

FOLHA = ("#17333f", "#1f5049", "#2f7455", "#4f9a5c", "#8cc168")
CASCA = ("#38243a", "#5b3b43", "#80574c", "#a87c60")
FERRO = ("#1c1f38", "#2f3558", "#4c5680", "#7f8bb0")
VERDE = ("#1d4a44", "#2f7458", "#4d9d6c", "#8fcf8c")
PINTADA = ("#2a2440", "#3f3a5c", "#5c5a80", "#6d7299", "#959dbd")  # cadeiras
PEDRA = ("#54566c", "#84848f", "#a8a5a6", "#c6c0b8", "#ebe2d0")

# tufos da copa: centro e raios, de trás para a frente
TUFOS = ((44, 17, 17, 11), (25, 22, 15, 11), (64, 24, 15, 11), (46, 29, 18, 11), (15, 37, 13, 10),
         (74, 39, 12, 10), (32, 42, 16, 11), (58, 44, 17, 11), (21, 53, 13, 8), (44, 56, 14, 9), (68, 55, 13, 8))


def arvore(semente=0):
    """Copa de 5 x 4 tiles feita de tufos: cada um claro em cima e escuro embaixo."""
    t = Tela(90, 102)
    # raízes, tronco e galhos
    for y in range(58, 98):
        meia = 5 if y < 88 else 5 + (y - 87) // 2
        for x in range(-meia, meia + 1):
            c = CASCA[2] if x < -1 else CASCA[1] if x < meia - 1 else CASCA[0]
            if (x * 5 + (y // 5) * 3) % 7 == 0:
                c = CASCA[0]
            elif x == -meia + 1:
                c = CASCA[3]
            t.p(45 + x, y, c)
    t.r(43, 97, 4, 1, (CASCA[0]))
    for lado in (-1, 1):
        for i in range(22):
            t.r(45 + lado * (2 + i) - 2, 72 - i, 4, 3, CASCA[1 if lado < 0 else 0])
            t.p(45 + lado * (2 + i) - 2, 72 - i, CASCA[2])
    for n, (cx, cy, rx, ry) in enumerate(TUFOS):
        cx += round((sorte(semente, n, 1) - .5) * 5)
        cy += round((sorte(semente, n, 2) - .5) * 4)
        for y in range(-ry, ry + 1):
            for x in range(-rx, rx + 1):
                if (x / rx) ** 2 + (y / ry) ** 2 < .82:
                    t.p(cx + x, cy + y, FOLHA[0] if y > ry * .35 else FOLHA[1])
        folhas = []
        for k in range(rx * ry // 2):
            ang, raio = sorte(semente, n, k, 3) * math.tau, math.sqrt(sorte(semente, n, k, 4))
            x, y = math.cos(ang) * raio, math.sin(ang) * raio
            luz = -y * 1.15 - x * .45 + (sorte(semente, n, k, 5) - .5) * .5
            tom = 0 if luz < -.65 else 1 if luz < -.05 else 2 if luz < .55 else 3 if luz < 1.05 else 4
            folhas.append((tom, round(cx + x * rx), round(cy + y * ry), k % 2))
        for tom, x, y, vira in sorted(folhas):
            t.r(x - 1, y, 3, 1, FOLHA[tom])
            t.p(x + (1 if vira else -1), y + 1, FOLHA[tom])
            t.p(x, y + 1, FOLHA[tom])
            t.p(x + (2 if vira else -2), y + 1, FOLHA[max(0, tom - 1)])
    t.contorna("#122637")
    return Peca(t.im, (45, 98), None, (0, -4, 40, 13))


def banco(vira):
    """Ripas de madeira em pés de ferro. `vira` é para onde olha quem senta: baixo, cima, esquerda ou direita."""
    if vira in ("esquerda", "direita"):
        return banco_de_lado(vira == "esquerda")
    t = Tela(24, 20)
    if vira == "cima":  # assento atrás, encosto de costas para quem vê
        t.r(1, 1, 22, 2, TABUA[4])
        t.r(1, 3, 22, 1, TABUA[1])
        for y in (5, 8, 11):
            t.r(1, y, 22, 2, TABUA[2])
            t.r(1, y, 22, 1, TABUA[3])
            t.r(1, y + 2, 22, 1, TABUA[0])
        for x in (4, 18):  # ferros que seguram o encosto por trás
            t.r(x, 4, 2, 15, FERRO[1])
            t.r(x, 4, 1, 15, FERRO[2])
    else:
        for y, c in ((1, 4), (4, 3), (7, 3)):
            t.r(1, y, 22, 2, TABUA[c])
            t.r(1, y + 2, 22, 1, TABUA[0])
        t.r(1, 10, 22, 3, TABUA[4])
        t.r(1, 12, 22, 1, TABUA[2])
        t.r(1, 13, 22, 1, TABUA[0])
        for x in (2, 19):
            t.r(x, 1, 1, 9, FERRO[2])
            t.r(x, 14, 3, 5, FERRO[1])
            t.r(x, 14, 1, 5, FERRO[2])
    t.contorna()
    return Peca(t.im, (12, 18), None, (0, -1, 13, 4))


def banco_de_lado(espelha):
    """Visto de cima e de lado: encosto à esquerda e assento à direita, ou o contrário."""
    t = Tela(17, 34)
    for y in (12, 28):  # pés da frente e de trás
        t.r(3, y, 2, 5, FERRO[1])
        t.r(13, y, 2, 5, FERRO[1])
        t.r(13, y, 1, 5, FERRO[2])
    t.r(5, 8, 10, 20, TABUA[4])  # assento, com as ripas ao comprido
    for x in (8, 11):
        t.r(x, 8, 1, 20, TABUA[1])
    t.r(14, 8, 1, 20, TABUA[3])
    t.r(5, 8, 1, 20, TABUA[1])  # sombra do encosto
    t.r(5, 28, 10, 2, TABUA[2])
    t.r(5, 29, 10, 1, TABUA[0])
    t.r(1, 1, 2, 20, TABUA[4])  # alto do encosto
    t.r(3, 1, 2, 20, TABUA[3])
    t.r(1, 21, 4, 8, TABUA[2])  # ponta do encosto, com as três ripas
    for y in (23, 26):
        t.r(1, y, 4, 1, TABUA[0])
    t.r(4, 20, 1, 11, FERRO[2])
    t.contorna()
    im = t.im.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if espelha else t.im
    return Peca(im, (8, 32), None, (0, -9, 9, 13))


def lixeira():
    t = Tela(16, 24)
    t.desenho(2, 1, [
        "...aaaaaa...",
        ".aaccddccaa.",
        "acceeeeeecca",
        "aceeeeeeeeca",
        "abccccccccba",
        "abbbbbbbbbba",
        ".acdbcbbcba.",
        ".acdbcbbcba.",
        ".acdbcbbcba.",
        ".accccccbba.",
        ".acdbcbbcba.",
        ".acdbcbbcba.",
        ".acdbcbbcba.",
        ".acdbcbbcba.",
        ".accccccbba.",
        "..abbbbbba..",
        "...aaaaaa...",
        "...aa..aa...",
        "..aaa..aaa..",
    ], dict(a=VERDE[0], b=VERDE[1], c=VERDE[2], d=VERDE[3], e=FERRO[0]))
    t.contorna()
    return Peca(t.im, (8, 20), None, (0, -1, 8, 3))


def poste():
    """Poste de ferro com lanterna, 5 tiles de altura."""
    t, b = Tela(24, 88), Tela(24, 88)
    m = 12
    t.r(m - 5, 80, 10, 4, FERRO[1])
    t.r(m - 5, 80, 10, 1, FERRO[3])
    t.r(m - 4, 72, 8, 8, FERRO[1])
    t.r(m - 4, 72, 2, 8, FERRO[2])
    t.r(m - 4, 72, 8, 1, FERRO[3])
    t.r(m - 3, 66, 6, 6, FERRO[1])
    t.r(m - 3, 66, 1, 6, FERRO[3])
    t.r(m - 2, 25, 4, 41, FERRO[1])
    t.r(m - 2, 25, 1, 41, FERRO[3])
    t.r(m + 1, 25, 1, 41, FERRO[0])
    for y in (30, 46, 62):
        t.r(m - 3, y, 6, 2, FERRO[2])
        t.r(m - 3, y + 2, 6, 1, FERRO[0])
    t.r(m - 5, 23, 10, 2, FERRO[2])  # apoio da lanterna
    t.r(m - 4, 25, 8, 1, FERRO[1])
    t.r(m - 6, 8, 12, 2, FERRO[2])
    t.r(m - 5, 6, 10, 2, FERRO[1])
    t.r(m - 3, 4, 6, 2, FERRO[2])
    t.r(m - 1, 1, 2, 3, FERRO[3])
    t.r(m - 5, 10, 10, 13, FERRO[0])
    for y in range(10, 23):
        f = 1 if y > 18 else 0
        b.r(m - 4 + f, y, 8 - 2 * f, 1, LUZ[1])
        b.r(m - 3 + f, y, 6 - 2 * f, 1, LUZ[2])
        if 12 <= y <= 19:
            b.r(m - 2, y, 4, 1, LUZ[3])
    t.contorna()
    halo = Tela(60, 88 + 20)
    for y in range(-26, 27):
        for x in range(-26, 27):
            forca = 46 if x * x + y * y < 260 else 26 if x * x + y * y < 640 else 0
            if forca:
                halo.px[30 + x, 36 + y] = rgba(LUZ[1], forca)
    halo.im.alpha_composite(b.im, (18, 20))
    corpo = Tela(60, 108)
    corpo.im.paste(t.im, (18, 20))
    return Peca(corpo.im, (30, 105), halo.im, (0, -2, 10, 4))


def cadeira(t, x, y, vira):
    """Cadeira de bar vista de lado; `vira` põe o encosto à direita."""
    def r(a, b, w, h, c):
        t.r(x + (14 - a - w if vira else a), y + b, w, h, c)
    r(2, 13, 2, 9, PINTADA[1])
    r(10, 16, 2, 6, PINTADA[1])
    r(4, 18, 6, 1, PINTADA[0])
    r(1, 8, 12, 6, PINTADA[3])  # assento
    r(1, 8, 12, 1, PINTADA[4])
    r(1, 14, 12, 2, PINTADA[1])
    r(0, -3, 4, 14, PINTADA[3])  # encosto
    r(0, -3, 4, 1, PINTADA[4])
    r(0, -3, 1, 14, PINTADA[4])
    r(3, -2, 1, 13, PINTADA[1])
    r(1, 1, 2, 1, PINTADA[1])
    r(1, 5, 2, 1, PINTADA[1])


def mesa_amigos():
    """Mesa de 2 tiles com quatro cadeiras: 64 x 32 px no chão."""
    t = Tela(68, 50)
    for vira, x in ((False, 3), (True, 51)):
        cadeira(t, x, 5, vira)
        cadeira(t, x, 25, vira)
    t.r(15, 12, 38, 27, PINTADA[0])
    t.r(16, 13, 36, 21, TABUA[3])
    for y in (18, 23, 28):
        t.r(16, y, 36, 1, TABUA[2])
    t.r(16, 13, 36, 1, TABUA[4])
    t.r(16, 13, 1, 21, TABUA[4])
    t.r(16, 34, 36, 4, TABUA[1])
    t.r(16, 34, 36, 1, TABUA[2])
    for x in (18, 47):
        t.r(x, 38, 3, 9, TABUA[1])
        t.r(x, 38, 1, 9, TABUA[2])
    for x, y, c in ((21, 16, "v"), (41, 16, "a"), (22, 26, "a"), (42, 26, "v")):
        t.r(x, y + 6, 6, 1, TABUA[2])
        copo(t, x, y, c)
    t.r(31, 20, 7, 4, PEDRA[4])
    t.r(32, 21, 5, 2, "#e0a050")
    t.contorna()
    return Peca(t.im, (2, 47), None, (32, -8, 33, 12))
