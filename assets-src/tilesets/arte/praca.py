"""Objetos da praça: árvore, banco, lixeira, poste, telescópio e mesa."""
import math

import numpy as np
from PIL import Image

from base import Peca, Tela, rgba, sorte
from barracas import TABUA, copo
from casario import LUZ

FOLHA = ("#17333f", "#1f5049", "#2f7455", "#4f9a5c", "#8cc168")
CASCA = ("#38243a", "#5b3b43", "#80574c", "#a87c60")
FERRO = ("#1c1f38", "#2f3558", "#4c5680", "#7f8bb0")
VERDE = ("#1d4a44", "#2f7458", "#4d9d6c", "#8fcf8c")
GLOBO = ("#a9bfe0", "#d8e8fa", "#ffffff")  # luz branca
PINTADA = ("#2a2440", "#3f3a5c", "#5c5a80", "#6d7299", "#959dbd")  # cadeiras
PEDRA = ("#54566c", "#84848f", "#a8a5a6", "#c6c0b8", "#ebe2d0")

# tufos da copa: centro e raios, de trás para a frente
TUFOS = ((44, 17, 17, 11), (25, 22, 15, 11), (64, 24, 15, 11), (46, 29, 18, 11), (15, 37, 13, 10),
         (74, 39, 12, 10), (32, 42, 16, 11), (58, 44, 17, 11), (21, 53, 13, 8), (44, 56, 14, 9), (68, 55, 13, 8))


def arvore(semente=0, acesa=False):
    """Copa de 5 x 4 tiles feita de tufos: cada um claro em cima e escuro embaixo. `acesa` põe as luzinhas."""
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
    return Peca(t.im, (45, 98), luzinhas(t, semente) if acesa else None, (0, -4, 40, 13))


def luzinhas(t, semente):
    """Fio de lampadinhas em volta do tronco, nos galhos e, aqui e ali, entre as folhas de baixo."""
    cascas = {rgba(c) for c in CASCA}
    pontos = [(45 + x + volta % 2, 54 + volta * 6 + round((x + 7) * .32), True)
              for volta in range(8) for x in range(-7, 8, 3)]
    for lado in (-1, 1):
        for i in range(0, 24, 3):
            zigue = i // 3 % 2
            pontos.append((45 + lado * (2 + i) + (1 if zigue else -1), 72 - i + zigue, True))
        for ramo, (x0, y0, dx, dy) in enumerate(((23, 53, 1, -.55), (18, 57, .45, -1), (8, 63, .5, -1.1))):
            pontos += [(round(45 + lado * (x0 + dx * i)), round(y0 + dy * i), False) for i in range(0, 19, 3)
                       if sorte(semente, lado, ramo, i, 77) < .6]

    def na_arvore(x, y, casca):
        if casca:
            return t.cheio(x, y) and t.px[x, y] in cascas
        return all(t.cheio(x + a, y + b) for a in (-4, 0, 4) for b in (-3, 0, 3))  # nada solto na beira da copa

    acesos = [p for p in pontos if na_arvore(*p)]
    b = Tela(t.w, t.h)
    halo = {}
    for x, y, casca in acesos:
        for a in range(-2, 3):
            for c in range(-2, 3):
                forca = 62 if a * a + c * c <= 2 else 26
                if t.cheio(x + a, y + c):
                    halo[x + a, y + c] = max(halo.get((x + a, y + c), 0), forca if casca else round(forca * .7))
    for (x, y), forca in halo.items():
        b.px[x, y] = rgba(LUZ[1], forca)
    for n, (x, y, casca) in enumerate(acesos):
        b.p(x, y, LUZ[3] if casca or n % 2 else LUZ[2])
        if casca and n % 3 == 0:  # algumas lâmpadas um pouco maiores
            b.p(x, y - 1, LUZ[2])
    return b.im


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


def banco_da_foto():
    """Banco comprido de pedra, sem encosto, como o da foto da Delciane e dos amigos (02/01/2027)."""
    t = Tela(76, 15)
    pedra = [hexa for hexa in ("#3d4257", "#565c74", "#767c92", "#979cae", "#b4b8c6")]
    for x in (6, 34, 62):  # os três pés
        t.r(x, 8, 8, 6, pedra[1])
        t.r(x, 8, 2, 6, pedra[2])
        t.r(x, 8, 8, 1, pedra[0])
    t.r(1, 1, 74, 4, pedra[3])  # assento e a borda da frente
    t.r(1, 1, 74, 1, pedra[4])
    t.r(1, 5, 74, 3, pedra[2])
    t.r(1, 7, 74, 1, pedra[1])
    for x in (25, 50):
        t.r(x, 1, 1, 7, pedra[2])
    t.contorna()
    return Peca(t.im, (38, 13), None, (0, -1, 39, 4))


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


def haste(t, m, topo, chao):
    """Pé e haste de ferro dos postes, com anéis. `topo` e `chao` são linhas da imagem."""
    for y, meia, alto in ((chao - 4, 5, 4), (chao - 12, 4, 8), (chao - 18, 3, 6)):
        t.r(m - meia, y, 2 * meia, alto, FERRO[1])
    t.r(m - 4, chao - 12, 2, 8, FERRO[2])
    for y, meia in ((chao - 4, 5), (chao - 12, 4)):
        t.r(m - meia, y, 2 * meia, 1, FERRO[3])
    t.r(m - 3, chao - 18, 1, 6, FERRO[3])
    t.r(m - 2, topo, 4, chao - 18 - topo, FERRO[1])
    t.r(m - 2, topo, 1, chao - 18 - topo, FERRO[3])
    t.r(m + 1, topo, 1, chao - 18 - topo, FERRO[0])
    for y in range(chao - 22, topo + 4, -16):
        t.r(m - 3, y, 6, 2, FERRO[2])
        t.r(m - 3, y + 2, 6, 1, FERRO[0])


def com_halo(t, b, pe, focos, cor, forte=46):
    """Põe o clarão em volta das lâmpadas e fecha a peça. `focos` são os centros das lâmpadas na imagem."""
    m = 20  # folga para o clarão não ser cortado
    forca = np.zeros((t.h + m, t.w + 2 * m), int)
    y, x = np.mgrid[0:t.h + m, 0:t.w + 2 * m]
    for cx, cy in focos:
        r2 = (x - cx - m) ** 2 + (y - cy - m) ** 2
        forca = np.maximum(forca, np.where(r2 < 260, forte, np.where(r2 < 640, round(forte * .57), 0)))
    halo = np.zeros((*forca.shape, 4), np.uint8)
    halo[forca > 0] = rgba(cor)
    halo[..., 3] = forca
    brilho = Image.fromarray(halo)
    brilho.alpha_composite(b.im, (m, m))
    corpo = Image.new("RGBA", brilho.size)
    corpo.paste(t.im, (m, m))
    return Peca(corpo, (pe[0] + m, pe[1] + m), brilho, (0, -2, 10, 4))


def poste():
    """Poste de ferro com lanterna, 5 tiles de altura."""
    t, b = Tela(24, 88), Tela(24, 88)
    m = 12
    haste(t, m, 25, 84)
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
    return com_halo(t, b, (m, 85), [(m, 16)], LUZ[1])


def poste_curvo():
    """Haste que se curva para a direita, com a lanterna pendurada na ponta."""
    t, b = Tela(40, 92), Tela(40, 92)
    m, raio, ponta = 9, 10, 29
    haste(t, m, 14, 88)
    for k in range(181):  # volta do braço, com ferro de 3 px
        a = math.pi * k / 180
        x, y = m + raio - math.cos(a) * raio, 14 - math.sin(a) * raio
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                t.p(round(x) + dx, round(y) + dy, FERRO[1])
    for k in range(181):
        a = math.pi * k / 180
        t.p(round(m + raio - math.cos(a) * (raio + 1)), round(14 - math.sin(a) * (raio + 1)), FERRO[3])
    t.r(ponta - 1, 14, 2, 4, FERRO[2])  # argola
    t.r(ponta - 2, 18, 4, 2, FERRO[3])
    t.r(ponta - 4, 20, 8, 2, FERRO[2])
    t.r(ponta - 5, 22, 10, 2, FERRO[1])
    t.r(ponta - 5, 22, 10, 1, FERRO[3])
    t.r(ponta - 4, 24, 8, 11, FERRO[0])
    t.r(ponta - 3, 35, 6, 1, FERRO[2])
    t.r(ponta - 1, 36, 2, 2, FERRO[1])
    for y in range(24, 35):
        f = 1 if y > 31 else 0
        b.r(ponta - 3 + f, y, 6 - 2 * f, 1, LUZ[1 if y in (24, 34) else 2])
        if 26 <= y <= 31:
            b.r(ponta - 2, y, 4, 1, LUZ[3])
    t.contorna()
    return com_halo(t, b, (m, 89), [(ponta, 29)], LUZ[1])


def poste_branco():
    """Poste alto e fino, com dois globos de luz branca."""
    t, b = Tela(40, 112), Tela(40, 112)
    m = 20
    haste(t, m, 14, 108)
    t.r(m - 1, 11, 2, 3, FERRO[3])
    t.r(m - 12, 19, 24, 2, FERRO[2])  # travessa
    t.r(m - 12, 19, 24, 1, FERRO[3])
    for lado in (-1, 1):
        for k in range(6):  # mão francesa
            t.r(m + lado * (2 + k) - 1, 27 - k, 2, 2, FERRO[1])
        x = m + lado * 11
        t.r(x - 3, 17, 6, 2, FERRO[1])
        t.r(x - 3, 17, 6, 1, FERRO[3])
        for y, meia in enumerate((2, 4, 5, 5, 5, 5, 5, 4, 3)):
            t.r(x - meia, 8 + y, 2 * meia, 1, FERRO[0])
            b.r(x - meia, 8 + y, 2 * meia, 1, GLOBO[1 if y < 7 else 0])
            if 1 <= y <= 5:
                b.r(x - meia + 1, 8 + y, 2 * meia - 3, 1, GLOBO[2])
    t.contorna()
    return com_halo(t, b, (m, 109), [(m - 11, 12), (m + 11, 12)], GLOBO[1], 32)


def telescopio():
    """Telescópio de moeda em pedestal, sem marca, apontado para o alto do mapa. A Del o usa por baixo."""
    t = Tela(26, 60)
    m, chao = 13, 57
    latao = ("#5a3a34", "#96683c", "#d2a04e", "#f6dc94")
    esmalte = ("#4a4d74", "#7f86ad", "#b9c2d8", "#f2f3ee")

    def faixa(y, meia, tons):
        """Linha de um corpo redondo: luz à esquerda, sombra à direita."""
        for x in range(-meia, meia):
            q = (x + .5 + meia) / (2 * meia)
            t.p(m + x, y, tons[2] if q < .14 else tons[3] if q < .36 else tons[2] if q < .6 else tons[1] if q < .84
                else tons[0])
    # sapata e coluna
    for k, meia in enumerate((8, 9, 9, 8, 6, 5)):
        faixa(chao - 1 - k, meia, FERRO)
    for y in range(32, chao - 6):
        faixa(y, 3, FERRO)
    faixa(chao - 7, 4, latao)
    # caixa das moedas
    t.r(m - 5, 38, 10, 9, esmalte[1])
    t.r(m - 5, 38, 10, 1, esmalte[3])
    t.r(m - 5, 38, 1, 9, esmalte[2])
    t.r(m + 4, 39, 1, 8, esmalte[0])
    t.r(m - 5, 46, 10, 1, esmalte[0])
    t.r(m - 2, 40, 4, 2, latao[3])
    t.r(m - 1, 40, 2, 1, "#1c1420")
    t.r(m - 2, 43, 4, 2, FERRO[0])
    # garfo que segura o tubo
    for lado in (-1, 1):
        t.r(m + lado * 8 - 1, 16, 2, 16, FERRO[2])
        t.r(m + lado * 8 - 1, 16, 1, 16, FERRO[3])
        t.r(m + lado * 8 - 1, 18, 2, 4, latao[2])
        t.r(m + lado * 8 - 1, 18, 2, 1, latao[3])
    t.r(m - 9, 31, 18, 2, FERRO[2])
    t.r(m - 9, 31, 18, 1, FERRO[3])
    # tubo: a boca larga fica longe, em cima, e o tubo afina até a ocular, perto da Del
    t.r(m - 5, 1, 10, 1, latao[1])
    for y in range(2, 28):
        faixa(y, 7 if y < 8 else 6 if y < 18 else 5, esmalte)
    for y in (2, 3, 8, 18, 19):
        faixa(y, 7 if y < 9 else 6, latao)
    for k, meia in enumerate((5, 5, 4)):  # tampa de trás, vista um pouco de cima
        faixa(27 + k, meia, FERRO)
    for y in range(28, 34):
        faixa(y, 3, latao if y > 31 else FERRO)
    t.r(m - 1, 32, 2, 1, "#1c1420")
    t.contorna()
    return Peca(t.im, (m, chao + 1), None, (0, -2, 11, 4))


def estojo():
    """Estojo de violino aberto no chão, com o forro vinho e algumas moedas. Fica no piso, sem altura."""
    t = Tela(30, 20)
    for y0, casco, forro in ((1, "#2a2440", "#641634"), (9, "#3f3a5c", "#8c264a")):
        for cx, r in ((8, 5), (19, 4)):
            for y in range(9):
                for x in range(cx - r - 1, cx + r + 3):
                    t.p(x, y0 + y, casco)
        for cx, rx, ry in ((9, 5, 3.4), (16, 3.5, 2.2), (21, 3.5, 2.6)):
            for y in range(9):
                for x in range(28):
                    if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - 4.5) / ry) ** 2 < 1:
                        t.p(x, y0 + y, forro)
    t.r(2, 9, 24, 1, PINTADA[4])
    for x, y in ((8, 13), (11, 15), (17, 13), (21, 14), (14, 13)):
        t.r(x, y, 2, 1, "#ffe08a")
        t.r(x, y + 1, 2, 1, "#b0781a")
    t.contorna()
    return Peca(t.im, (15, 18))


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


def cadeira_madeira(t, x, y, vira):
    """Cadeira dobrável de ripas vista de lado, com pés cruzados; `vira` põe o encosto à direita."""
    def r(a, b, w, h, c):
        t.r(x + (14 - a - w if vira else a), y + b, w, h, c)
    for k in range(10):  # pés em X
        r(2 + k * 8 // 9, 13 + k, 2, 1, TABUA[1])
        r(11 - k * 8 // 9, 13 + k, 2, 1, TABUA[2])
    r(0, -3, 3, 13, TABUA[2])  # encosto
    r(0, -3, 1, 13, TABUA[4])
    r(0, -3, 3, 1, TABUA[4])
    for b in (1, 5):
        r(0, b, 3, 1, TABUA[0])
    r(1, 9, 12, 4, TABUA[3])  # assento
    r(1, 9, 12, 1, TABUA[4])
    for a in (4, 8):
        r(a, 10, 1, 2, TABUA[2])
    r(1, 12, 12, 1, TABUA[1])


def mesa_madeira(i=0):
    """Mesa dobrável de 2 x 1 com uma cadeira de cada lado, sem guarda-sol. Os assentos ficam vazios."""
    w, h, m = 64, 42, 32
    t, b = Tela(w, h), Tela(w, h)
    cadeira_madeira(t, 8, h - 26, False)
    cadeira_madeira(t, 42, h - 26, True)
    for k in range(12):  # pés em X
        t.r(m - 8 + k, h - 15 + k, 2, 1, TABUA[0])
        t.r(m + 6 - k, h - 15 + k, 2, 1, TABUA[1])
    t.r(m - 10, h - 25, 20, 9, TABUA[3])  # tampo de ripas
    t.r(m - 10, h - 25, 20, 1, TABUA[4])
    for y in (22, 19):
        t.r(m - 10, h - y, 20, 1, TABUA[2])
    t.r(m - 10, h - 16, 20, 2, TABUA[1])
    copo(t, m - (8 if i % 2 else 9), h - 25, "va"[i % 2])
    copo(t, m + 4, h - 26, "av"[i // 2 % 2])
    t.r(m - 1, h - 27, 3, 5, "#e8d8b0")  # vela em um copo
    t.contorna()
    b.r(m - 1, h - 27, 3, 5, LUZ[1])
    b.r(m, h - 30, 1, 4, LUZ[3])
    return Peca(t.im, (16, h - 3), b.im, (16, -4, 26, 8))
