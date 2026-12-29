"""Teatro Amazonas de frente e o jardim com a escadaria dupla. Sem texto; o relevo do frontão é genérico."""
import math

import numpy as np
from PIL import Image, ImageDraw

import largo_dados as d
from base import CONTORNO, T, Peca, Tela, ladrilha, rgba, sorte
from casario import BARRO, LUZ, escurece
from monumento import Escultura
from obras import FLORES, NATA, ROSADO, flor, grama, pilar, tufo
from praca import PEDRA
from predios import (AZUL, OURO, VERDE, VIDRO, balaustrada, coluna, cornija, curva, mistura, parede,
                     pilastra, sombra, telhas)

ROSA = ("#9c5964", "#c2807f", "#e3a598", "#f2c2b1", "#fcdccc")  # salmão claro das paredes
CREME = ("#94797f", "#c6aea6", "#ebdccc", "#faf2e4", "#fffef8")  # colunas, molduras e frontão
VINHO = ("#4e2234", "#74323f", "#97505a", "#b56d70", "#cf8f8a")  # barrado e pórticos de lado
FERRO = ("#17151f", "#2b2833", "#4d4855")
QUINA = 16  # largura da pilastra da quina
F = 4  # folga em volta, para as cornijas
TELHA = tuple(mistura(c, "#7a2438", .35) for c in BARRO)
CLARAO = "#fff0c4"
BRONZE = ("#1c1a26", "#453d40", "#776a55", "#ad9a70", "#ead9a4")  # estátuas do jardim
MOSAICO = (AZUL[3], OURO[3], VERDE[3], OURO[2])


# --- Prédio ------------------------------------------------------------------------
def tom(rampa, luz):
    return rampa[max(0, min(4, round(luz)))]


def cupula(t, b, cx):
    """Tambor verde, faixa de vidro, calota dourada com losangos azuis e lanterna verde."""
    raio, tambor = 82, 85
    for x in range(-tambor, tambor):
        s = (x + .5) / tambor
        volta = math.degrees(math.asin(s))
        luz = 2.8 - 1.9 * abs(s + .3) ** 1.6
        for y in range(58, 114):
            yy = y + round(3 * math.sqrt(1 - s * s))  # a frente do tambor fica mais baixa que os lados
            if y < 62 or 71 <= y < 75:
                c = CREME[3] if y == 74 else tom((mistura(MOSAICO[int((volta + 90) / 6) % 4], CONTORNO, .35),) * 2
                                                       + (MOSAICO[int((volta + 90) / 6) % 4],) * 3, luz)
            elif y < 71:
                k = (volta + 90) % 7.5
                c = OURO[1] if k < 1.4 else VIDRO[0] if y < 64 else VIDRO[1]
                if k >= 1.4 and 64 <= y < 70:
                    b.p(cx + x, yy, "#a8583c" if y < 66 or abs(s) > .85 else LUZ[0])
            else:
                k = abs(abs(volta) - 52) / 13 + abs(y - 84) / 8.5  # losangos que aparecem ao lado do telhado
                c = tom(AZUL if k < .32 else OURO if k < 1 else VERDE, luz + (k < 1) * .3)
                if k >= 1 and (x + y) % 6 == 0:
                    c = tom(VERDE, luz - 1)
            t.p(cx + x, yy, c)
    topo, base = 11, 61
    for y in range(topo, base):
        v = (base - y - .5) / (base - topo)
        meia = raio * math.sqrt(1 - v ** 2.05)
        for x in range(round(-meia), round(meia)):
            s = max(-1, min(1, (x + .5) / meia))
            volta = math.degrees(math.asin(s))
            k = abs((volta + 90) % 45 - 22.5) / 12 + abs(v - .5) / .34
            cor = (("#6b2f3a", "#8e4240", "#b8503f", "#d9724f", "#eea070") if k < .2 else OURO if k < .36 else AZUL)\
                if k < 1 else OURO
            luz = 2.9 - 1.8 * abs(s + .28) ** 1.5 + v * .5
            if 1 <= k < 1.14:
                luz -= 1.5  # friso escuro em volta do losango
            fila = y // 3
            corre = (int((volta + 90) / 180 * 78 * (.35 + .65 * math.sqrt(1 - v * v))) + fila % 2 * 2) % 4
            luz += -.9 if y % 3 == 2 and corre in (0, 3) else -.45 if corre == 0 else .35 if y % 3 == 0 else 0
            t.p(cx + x, y, tom(cor, luz))
    for y in range(7, 17):  # capuz verde que abre para baixo
        meia = 4 + round(17 * ((y - 7) / 10) ** 2.1)
        for x in range(-meia, meia):
            t.p(cx + x, y, tom(VERDE, 3.6 - 2.8 * (x + meia) / (2 * meia)))
    t.r(cx - 5, 7, 10, 1, OURO[3])
    for y, meia in ((6, 3), (5, 4), (4, 4), (3, 3), (2, 2), (1, 1), (0, 1)):  # lanterna e ponta
        t.r(cx - meia, y, 2 * meia, 1, VERDE[3])
        t.r(cx - meia, y, meia, 1, VERDE[4])


def cobertura(t, cx, w):
    """Telhado: água da frente em triângulo, lados que somem para trás e platibandas claras."""
    base = ladrilha(telhas(TELHA), t.w, 128, lambda i, j: (i % 4, j % 4))
    esq, dir_, beira, cume = F + 3, F + w - 4, 119, 78
    lapis = ImageDraw.Draw(t.im)
    for lado, f in ((1, .62), (-1, .5)):
        m = Image.new("L", base.size)
        xs = (esq, esq + 34, cx, cx) if lado == 1 else (dir_, dir_ - 34, cx, cx)
        ImageDraw.Draw(m).polygon([(xs[0], beira), (xs[1], 97), (xs[2], 97), (xs[3], beira)], fill=255)
        t.im.paste(escurece(base, f), (0, 0), m)
    m = Image.new("L", base.size)
    ImageDraw.Draw(m).polygon([(esq + 10, beira), (cx, cume), (dir_ - 10, beira)], fill=255)
    t.im.paste(escurece(base, .92), (0, 0), m)
    for x0, x1 in ((esq + 10, cx), (dir_ - 10, cx)):
        lapis.line((x0, beira, x1, cume), fill=rgba(TELHA[0]), width=3)
        lapis.line((x0, beira - 1, x1, cume - 1), fill=rgba(TELHA[4]), width=1)
    for a, z, c in ((esq - 2, esq + 33, CREME), (dir_ + 2, dir_ - 33, CREME)):
        for k, tm in ((3, 1), (2, 2), (1, 3), (0, 4), (-1, 4), (-2, 3)):
            lapis.line((a, beira + k, z, 97 + k), fill=rgba(c[tm]))


def arco_vazado(t, b, cx, y, w, h, faz):
    """Vão em arco pleno; `faz(v, l)` desenha o que se vê lá dentro."""
    v, l = Tela(w, h), Tela(w, h)
    faz(v, l)
    for i in range(w):
        for yy in range(curva(i, w, "pleno")):
            v.px[i, yy] = l.px[i, yy] = (0, 0, 0, 0)
    t.im.alpha_composite(v.im, (cx - w // 2, y))
    b.im.alpha_composite(l.im, (cx - w // 2, y))


def moldura(t, cx, y, w, h, m=3, arco=True):
    for i in range(w + 2 * m):
        yy = y - m + (curva(i, w + 2 * m, "pleno") if arco else 0)
        t.r(cx - w // 2 - m + i, yy, 1, y + h - yy, CREME[4 if i == 0 else 1 if i == w + 2 * m - 1 else 3])
        t.p(cx - w // 2 - m + i, yy, CREME[4])
        t.p(cx - w // 2 - m + i, yy - 1, ROSA[1])


def caixilho(v, l, aceso=True):
    """Vidraça com caixilho claro, do tamanho da tela."""
    v.r(0, 0, v.w, v.h, CREME[2])
    for y in range(1, v.h - 1):
        for x in range(1, v.w - 1):
            if x in (v.w // 2, v.w // 2 - 1) or (v.h - y) % 7 == 0:
                continue
            if aceso:
                l.p(x, y, LUZ[1] if y < v.h * .35 else LUZ[2])
            else:
                v.p(x, y, VIDRO[2] if (x + y) % 9 == 0 else VIDRO[1])


def blocos(t, x, y, w, h, c, fiada=7, larg=22):
    """Juntas da parede em blocos: riscos deitados e emendas alternadas, com luz embaixo de cada risco."""
    risco, claro = mistura(c[2], c[1], .6), mistura(c[2], c[3], .55)
    for k, yy in enumerate(range(y, y + h, fiada)):
        t.r(x, yy, w, 1, risco)
        if yy + 1 < y + h:
            t.r(x, yy + 1, w, 1, claro)
        for xx in range(x + (larg // 2 if k % 2 else larg - 2), x + w, larg):
            t.r(xx, yy, 1, min(fiada, y + h - yy), risco)


def barrado(t, x, y, w, h):
    """Faixa vermelho-escura no pé da parede."""
    t.r(x, y, w, h, VINHO[1])
    t.r(x, y, w, 1, VINHO[2])
    t.r(x, y + h - 2, w, 2, VINHO[0])


def balcao_de_ferro(t, cx, y, w):
    """Guarda de ferro trabalhado, com 8 px de altura."""
    x = cx - w // 2
    for i in range(w):
        for j in range(8):
            if j in (0, 7) or i in (0, w - 1) or (i + j) % 4 == 0 or (i - j) % 4 == 0:
                t.p(x + i, y + j, FERRO[1] if j else FERRO[2])
    t.r(x + 1, y + 8, w - 2, 1, FERRO[0])


def quina(t, x, w):
    """Pilastra branca da quina: lisa em cima e com sulcos no térreo."""
    for y, h in ((125, 21), (153, 41), (198, 33)):
        pilastra(t, x, y, w, h, CREME)
    for y in range(206, 226, 5):
        t.r(x + 1, y, w - 2, 1, CREME[1])
        t.r(x + 1, y + 1, w - 2, 1, CREME[4])
    t.r(x - 1, 228, w + 2, 3, CREME[3])
    barrado(t, x - 1, 231, w + 2, 9)


def ala(t, b, x, cx, fora):
    """Um dos lados, como nas fotos da Delciane: x é o começo, cx o eixo das janelas, `fora` a quina."""
    larg = 80
    parede(t, x, 118, larg, 122, ROSA, x)
    blocos(t, x, 153, larg, 41, ROSA)
    blocos(t, x, 200, larg, 31, ROSA)
    barrado(t, x, 231, larg, 9)
    # andar de cima: janela em meia-lua e painel liso
    t.r(cx - 17, 141, 34, 4, CREME[2])
    t.r(cx - 16, 142, 32, 2, ROSA[3])
    moldura(t, cx, 129, 20, 10, 2)
    arco_vazado(t, b, cx, 129, 20, 10, caixilho)
    t.r(cx - 13, 138, 26, 2, CREME[4])
    # meio: medalhão com busto e janela com verga e balcão de ferro
    for r, c in ((6, CREME[3]), (4, "#4a3440")):
        for yy in range(-r, r + 1):
            m = round(math.sqrt(r * r - yy * yy))
            t.r(cx - m, 159 + yy, 2 * m, 1, c)
    t.r(cx - 8, 163, 16, 2, CREME[3])
    t.r(cx - 1, 156, 3, 3, BRONZE[3])
    t.r(cx - 2, 159, 5, 3, BRONZE[2])
    t.r(cx - 14, 167, 28, 2, CREME[4])
    t.r(cx - 13, 169, 26, 1, CREME[0])
    t.r(cx - 11, 170, 22, 24, CREME[3])
    t.r(cx - 11, 170, 1, 24, CREME[4])
    t.r(cx + 10, 170, 1, 24, CREME[1])
    arco_vazado(t, b, cx, 173, 12, 20, caixilho)
    # térreo, com as pedras em leque em volta do arco
    for a in (-60, -35, 35, 60):
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
        for r in range(12, 18):
            t.p(round(cx + r * s), round(212 - r * c), mistura(ROSA[2], ROSA[1], .6))
    moldura(t, cx, 206, 14, 25, 4)
    arco_vazado(t, b, cx, 206, 14, 25, caixilho)
    # pilastra de dentro, junto do pórtico, e a da quina
    dentro_ = x + larg - 8 if fora == x else x
    for y, h in ((125, 21), (153, 41), (198, 33)):
        pilastra(t, dentro_, y, 8, h, CREME)
    quina(t, fora, QUINA)
    for y in (118, 146, 194):
        cornija(t, x - 2, y, larg + 4, CREME, y != 194)
        sombra(t, x, y + (4 if y == 194 else 7), larg, 2, 70)
    b.im.paste((0, 0, 0, 0), (cx - 13, 187, cx + 13, 196))
    balcao_de_ferro(t, cx, 187, 24)


LATERAL = (64, 122)  # tamanho do desenho do pórtico de lado


def portico_lateral(lado):
    """Pórtico baixo ao lado do prédio: arco com portão, terraço com balaustrada e a estátua com o globo aceso.

    `lado` é -1 à esquerda do Teatro e 1 à direita. A quina de fora fica do lado oposto ao prédio.
    """
    w, h = LATERAL
    t, b = Tela(w + 2 * F, h), Tela(w + 2 * F, h)
    x, chao = F, h
    topo = chao - 46  # alto da parede
    escuro = (VINHO[0], VINHO[1], VINHO[2], VINHO[3], VINHO[4])
    # piso do terraço, visto de cima, e a guarda do lado de fora
    for yy in range(topo - 36, topo - 8):
        for xx in range(x, x + w):
            junta = yy % 7 == 0 or (xx + yy // 7 % 2 * 7) % 14 == 0
            t.p(xx, yy, PEDRA[1] if junta else PEDRA[2])
    fora = x if lado == -1 else x + w - 6
    balaustrada(t, x, topo - 40, w, CREME, 8)
    t.r(fora, topo - 40, 6, 36, CREME[3])
    t.r(fora, topo - 40, 1, 36, CREME[4])
    t.r(fora + 5, topo - 40, 1, 36, CREME[1])
    # parede em blocos e arco com portão
    t.r(x, topo, w, 46, escuro[2])
    blocos(t, x, topo + 6, w, 32, escuro, 6, 18)
    barrado(t, x, chao - 8, w, 8)
    cx = x + w // 2

    def vao(v, l):
        v.r(0, 0, v.w, v.h, "#2a1826")
        l.r(0, 0, v.w, v.h, "#4a2430")
        l.r(3, 5, v.w - 6, v.h - 5, "#7a3c36")
        l.r(6, 9, v.w - 12, v.h - 9, "#a85c40")
        l.r(v.w // 2 - 1, 4, 3, 4, LUZ[3])  # lampião pendurado
        for i in range(0, v.w, 3):
            l.r(i, v.h - 15 + abs(i - v.w // 2) // 3, 1, 15, FERRO[1])
        l.r(0, v.h - 8, v.w, 1, FERRO[2])
    for r in range(28):
        t.r(cx - 14 + r, topo + 9 + curva(r, 28, "pleno"), 1, 4, escuro[3])
    arco_vazado(t, b, cx, topo + 12, 22, 34, vao)
    # cornija e balaustrada da frente
    cornija(t, x - 2, topo - 2, w + 4, CREME)
    sombra(t, x, topo + 2, w, 2, 80)
    balaustrada(t, x, topo - 13, w, CREME, 11)
    for px in (x, x + w - 9):
        t.r(px, topo - 14, 9, 12, CREME[3])
        t.r(px, topo - 14, 9, 2, CREME[4])
        t.r(px + 8, topo - 12, 1, 10, CREME[1])
        t.r(px + 2, topo - 10, 5, 6, ROSA[2])
    # estátua na quina de fora
    ex = x + 9 if lado == -1 else x + w - 9
    luminaria(t, b, ex, topo - 14, -lado)
    t.contorna("#2f2035")
    propria = Image.new("RGBA", t.im.size)
    propria.paste(t.im)
    alfa = np.asarray(t.im.getchannel("A"), np.uint16) * 110 // 255
    propria.putalpha(Image.fromarray(alfa.astype(np.uint8)))
    propria.alpha_composite(b.im)
    return Peca(t.im, (F, h), propria, focos=[(w / T / 2, .4, 2, 1.4)])


def luminaria(t, b, x, y, lado):
    """Figura de bronze de pé, com o braço para cima segurando um globo de luz. (x, y) é o pé."""
    corpo, brilho = Tela(24, 52), Tela(24, 52)
    e = Escultura(corpo, brilho, BRONZE)

    def v(a):
        return 12 + lado * a
    corpo.r(7, 43, 10, 8, NATA[1])  # pedestal
    corpo.r(6, 43, 12, 2, NATA[3])
    e.membro(12, 29, 12, 41, 3, 4.2, 1)  # manto
    e.membro(12, 20, 12, 28, 3.2, 2.6)  # tronco
    e.membro(12, 15, 12, 15, 2.6)  # cabeça
    e.membro(v(-3), 20, v(-5), 28, 1.3, 1.1)
    e.membro(v(3), 20, v(5), 9, 1.4, 1.1)  # braço erguido
    corpo.contorna("#141626")
    corpo.im.alpha_composite(brilho.im)
    for dy, m in ((1, 1), (2, 2), (3, 3), (4, 3), (5, 3), (6, 2), (7, 1)):
        corpo.r(v(5) - m, dy, 2 * m + 1, 1, "#fff0c4")
        b.r(x - 12 + v(5) - m, y - 51 + dy, 2 * m + 1, 1, "#fff6d8")
    t.im.alpha_composite(corpo.im, (x - 12, y - 51))


def relevo(t, cx, y):
    """Escudo entre duas figuras reclinadas, em pedra clara. `y` é a base."""
    v = Tela(140, 34)
    lapis = ImageDraw.Draw(v.im)
    for s in (1, -1):
        def p(*pts):
            return [(70 + s * a, 33 - c) for a, c in pts]
        claro = rgba(CREME[4])
        lapis.polygon(p((10, 0), (24, 0), (24, 9), (18, 17), (12, 16)), fill=claro)     # tronco e manto
        lapis.line(p((18, 6), (33, 12)), fill=claro, width=5)                            # coxa
        lapis.line(p((33, 12), (43, 2), (47, 2)), fill=claro, width=4)                   # joelho dobrado
        lapis.line(p((18, 2), (36, 2), (52, 1)), fill=claro, width=4)                    # perna estendida
        lapis.line(p((13, 14), (9, 20)), fill=claro, width=3)                            # braço no escudo
        lapis.line(p((18, 14), (27, 12), (30, 15)), fill=claro, width=2)                 # braço de fora
        lapis.ellipse([*(min(a, c) for a, c in zip(*p((13, 24), (18, 18)))),
                       *(max(a, c) for a, c in zip(*p((13, 24), (18, 18))))], fill=claro)
        lapis.line(p((50, 1), (57, 4), (62, 1)), fill=claro, width=2)                    # ramo
    im = v.im
    t.im.alpha_composite(tinge(im, ROSA[0]), (cx - 69, y - 32))
    t.im.alpha_composite(tinge(im, CREME[1]), (cx - 70, y - 33))
    t.im.alpha_composite(im, (cx - 70, y - 34))
    for a, c, e, f in ((14, 4, 8, 1), (24, 2, 12, 0), (15, 8, 4, 3)):  # dobras
        for x in (cx + a, cx - a - e):
            t.r(x, y - c - f, e, 1, CREME[2])
    for r, c in ((9, CREME[1]), (8, CREME[4]), (6, CREME[2]), (5, ROSA[3])):
        for yy in range(-r - 2, r + 3):
            m = round(r * math.sqrt(max(0, 1 - (yy / (r + 2.5)) ** 2)))
            t.r(cx - m, y - 13 + yy, 2 * m, 1, c)
    t.desenho(cx - 3, y - 18, ("#....#", "##..##", ".#..#.", ".#..#.", ".#..#.", ".####.", "..##..", ".####."),
              {"#": CREME[4]})  # lira
    t.r(cx - 5, y - 26, 10, 2, CREME[4])
    for x in (-5, -1, 3):
        t.r(cx + x, y - 28, 2, 2, CREME[4])


def tinge(im, c):
    chapada = Image.new("RGBA", im.size, rgba(c))
    chapada.putalpha(im.getchannel("A"))
    return chapada


def clarao(b, x, y, w, alto, forte=165):
    """Luz do refletor que sobe do pé `y`: três faixas, cada vez mais fracas."""
    for k, parte in enumerate((.3, .6, 1)):
        ate, de = round(alto * parte), round(alto * (0, .3, .6)[k])
        b.im.alpha_composite(Image.new("RGBA", (w, ate - de), rgba(CLARAO, forte * (3 - k) // 3)), (x, y - ate))


def na_frente(t, b, x, y, h):
    """Coluna solta, que tapa a luz da galeria atrás dela."""
    coluna(t, x, y, 6, h, CREME)
    b.im.paste((0, 0, 0, 0), (x, y, x + 6, y + h))
    for yy, alto in ((y, 5), (y + h - 4, 4)):
        b.im.paste((0, 0, 0, 0), (x - 2, yy, x + 8, yy + alto))
    clarao(b, x - 1, y + h, 8, h * 2 // 3)


def portico(t, b, cx):
    """Cinco arcos abertos, galeria de colunas, colunas curtas e frontão em arco."""
    larg = (d.TEATRO["portico"][2] - d.TEATRO["portico"][0]) * T
    x0 = cx - larg // 2
    vaos = [cx + 30 * i for i in range(-2, 3)]
    apoios = [cx + 30 * i - 15 for i in range(-2, 4)]
    sombra(t, x0 + larg, 124, 7, 116, 90)
    parede(t, x0, 136, larg, 152, ROSA, 4)

    # térreo
    for i, vao_x in enumerate(vaos):
        def dentro(v, l, i=i):
            v.r(0, 0, v.w, v.h, ROSA[0])
            v.r(3, 13, v.w - 6, v.h - 20, CREME[2])
            for y in range(v.h - 7, v.h):
                v.r(0, y, v.w, 1, PEDRA[2 if y % 3 else 1])
            l.r(0, 0, v.w, v.h - 7, "#8c4038")
            l.r(0, 0, v.w, 8, "#b8603c")
            l.r(0, v.h - 7, v.w, 7, "#c98a5c")
            l.r(0, v.h - 7, v.w, 1, "#6e3040")
            l.r(4, 14, v.w - 8, v.h - 21, CREME[2])
            l.r(5, 15, v.w - 10, v.h - 23, LUZ[1])
            l.r(6, 21, v.w - 12, v.h - 35, LUZ[2])
            l.r(v.w // 2 - 1, 15, 1, v.h - 22, CREME[1])
            for y in (20, 28, 36):
                l.r(4, y, v.w - 8, 1, CREME[1])
            l.r(5, 37, v.w - 10, v.h - 45, CREME[3])
            l.r(v.w // 2 - 1, 37, 1, v.h - 44, CREME[0])
            l.r(0, 0, 2, v.h, "#5a2a3c")  # espessura da parede
            l.r(v.w // 2 - 2, 6, 3, 4, LUZ[3])
        for r in range(27):  # aduela clara em volta do arco
            t.r(vao_x - 13 + r, 230 + curva(r, 27, "pleno"), 1, 6, ROSA[4 if r < 13 else 3])
        arco_vazado(t, b, vao_x, 232, 21, 56, dentro)
    for y in range(243, 278, 7):
        for a in apoios[1:-1]:
            t.r(a - 4, y, 9, 1, ROSA[1])
    for a in apoios[1:-1]:
        t.r(a - 5, 278, 10, 10, ROSA[1])
        t.r(a - 5, 278, 10, 1, ROSA[3])
        t.r(a - 5, 286, 10, 2, ROSA[0])
        t.r(a - 5, 249, 10, 2, ROSA[4])
    for x in (x0, x0 + larg - 21):  # maciços claros das pontas
        t.r(x, 231, 21, 47, CREME[3])
        t.r(x, 231, 1, 47, CREME[4])
        t.r(x + 20, 231, 1, 47, CREME[1])
        t.r(x + 6, 250, 9, 18, CREME[1])
        t.r(x + 7, 251, 8, 17, ROSA[2])
        t.r(x - 1, 278, 23, 10, ROSA[1])
        t.r(x - 1, 278, 23, 1, ROSA[3])
        t.r(x - 1, 286, 23, 2, ROSA[0])

    # galeria principal
    dentro_x, dentro_l = x0 + 14, larg - 28
    t.r(dentro_x, 176, dentro_l, 40, ROSA[1])
    b.im.alpha_composite(Image.new("RGBA", (dentro_l, 38), rgba("#b4554e", 150)), (dentro_x, 178))
    for vao_x in vaos:
        moldura(t, vao_x, 184, 12, 32, 2)
        b.im.paste((0, 0, 0, 0), (vao_x - 9, 181, vao_x + 9, 216))
        arco_vazado(t, b, vao_x, 184, 12, 32, caixilho)
    sombra(t, dentro_x, 176, dentro_l, 5, 110)
    t.r(x0 + 1, 213, larg - 2, 10, CREME[1])
    balaustrada(t, dentro_x, 213, dentro_l, ROSA, 10)
    b.im.paste((0, 0, 0, 0), (x0, 212, x0 + larg, 223))
    t.r(x0, 212, larg, 2, CREME[4])
    for a in apoios:
        t.r(a - 4, 212, 8, 11, CREME[3])
        t.r(a + 3, 213, 1, 10, CREME[1])
        na_frente(t, b, a - 3, 177, 36)
    for x in (x0 + 2, x0 + larg - 9):
        t.r(x - 1, 212, 9, 11, CREME[3])
        na_frente(t, b, x, 177, 36)

    # galeria de cima
    t.r(dentro_x - 6, 146, dentro_l + 12, 22, ROSA[1])
    b.im.alpha_composite(Image.new("RGBA", (dentro_l, 17), rgba("#a84a48", 150)), (dentro_x, 149))
    for vao_x in vaos:
        t.r(vao_x - 9, 153, 18, 8, CREME[2])
        b.im.paste((0, 0, 0, 0), (vao_x - 9, 153, vao_x + 9, 161))
        b.r(vao_x - 8, 154, 16, 6, LUZ[1])
        b.r(vao_x - 7, 155, 14, 4, LUZ[2])
        b.r(vao_x - 1, 154, 1, 6, CREME[1])
    sombra(t, dentro_x - 6, 146, dentro_l + 12, 3, 110)
    for a in apoios:
        na_frente(t, b, a - 3, 146, 21)
    for x in (x0 + 2, x0 + larg - 9):
        na_frente(t, b, x, 146, 21)

    # entablamentos: em cima dos arcos, entre as galerias e embaixo do frontão
    for y, h in ((222, 8), (167, 10), (136, 10)):
        t.r(x0, y, larg, h, CREME[3])
        cornija(t, x0 - 3, y, larg + 6, CREME, h == 10)
        t.r(x0, y + h - 1, larg, 1, CREME[1])
        sombra(t, x0, y + h, larg, 1, 80)

    # frontão
    meia, alto = larg // 2 + 2, 43
    for x in range(-meia, meia):
        yy = 136 - round(alto * math.sqrt(1 - ((x + .5) / meia) ** 2))
        t.r(cx + x, yy, 1, 136 - yy, ROSA[2])
        # a faixa acompanha o arco: medida na direção do raio
        for y in range(yy, 136):
            k = (1 - math.hypot((x + .5) / meia, (136 - y - .5) / alto)) * alto * (1 + .9 * abs(x / meia) ** 3)
            if k < 11:
                t.p(cx + x, y, (CREME[4], CREME[4], CREME[3], CREME[1], CREME[3], CREME[3], CREME[2], CREME[3],
                                CREME[1], ROSA[0], ROSA[1])[max(0, int(k))])
                if k < 9:
                    b.px[cx + x, y] = rgba(CLARAO, 70)
    for x in range(-meia + 12, meia - 12):  # refletor no pé do frontão
        alto_luz = round(13 * math.sqrt(1 - (x / meia) ** 2))
        for y in range(136 - alto_luz, 136):
            b.px[cx + x, y] = rgba(CLARAO, 95 if y >= 136 - alto_luz // 2 else 50)
    relevo(t, cx, 136)


def teatro():
    """Corpo e pórtico em uma imagem só; a parte ao lado do pórtico, no terraço, fica vazia."""
    x0, y0, x1, _ = d.TEATRO["corpo"]
    w, h = (x1 - x0) * T, (d.TEATRO["portico"][3] - y0) * T
    t, b = Tela(w + 2 * F, h), Tela(w + 2 * F, h)
    cx = F + w // 2
    cupula(t, b, cx)
    cobertura(t, cx, w)
    ala(t, b, F, F + 44, F)
    ala(t, b, F + w - 80, F + w - 44, F + w - QUINA)
    portico(t, b, cx)
    t.contorna("#2f2035")
    # refletores: parte da cor da fachada não escurece; a cúpula fica mais viva
    propria = Image.new("RGBA", t.im.size)
    propria.paste(t.im)
    forca = Image.new("L", t.im.size, 135)
    forca.paste(165, (0, 0, t.w, 81))
    ImageDraw.Draw(forca).rectangle((0, 81, t.w, 119), fill=130)
    alfa = np.asarray(t.im.getchannel("A"), np.uint16) * np.asarray(forca) // 255
    propria.putalpha(Image.fromarray(alfa.astype(np.uint8)))
    propria.alpha_composite(b.im)
    focos = [(11 + 2 * i, .5, 2.2, 1.8) for i in (-3, -1.5, 0, 1.5, 3)]
    return Peca(t.im, (F, h), propria, faixa=(w, -h + 130, 7, h - 130 - 48), focos=focos)


def luzes_teatro():
    """Focos dos refletores em metros: térreo, galerias, frontão, tambor da cúpula e alas."""
    pe = d.TEATRO["portico"][3]
    eixo = (d.TEATRO["corpo"][0] + d.TEATRO["corpo"][2]) / 2
    focos = [(eixo + i * 1.9, pe - .5, 1.7, 3.3) for i in (-3, -2, -1, 0, 1, 2, 3)]
    focos += [(eixo + i * 1.9, pe - 5.2, 1.6, 2.6) for i in range(-3, 4)]
    focos += [(eixo + i * 2.4, pe - 8.4, 2, 1.6) for i in (-2, -1, 0, 1, 2)] + [(eixo, pe - 10.4, 7.4, 2.4)]
    focos += [(eixo + s * 8.4, y, 2.9, r) for s in (-1, 1) for y, r in ((8.4, 3.4), (3.6, 2.6))]
    focos += [((x0 + x1) / 2, y1 - 1.2, 2.4, 2.4) for x0, _, x1, y1 in d.PORTICOS_LATERAIS]
    return focos


# --- Terraço, jardins e escadaria ----------------------------------------------------
# Metros a partir do eixo do Teatro; o lado esquerdo é o espelho do direito.
EIXO = 3
FRENTE = (-16, 19, 22, 44)
BORDA_JARDIM = [(17.9, 19.2), (12, 19.2), (5, 19.2), (2.7, 20.2), (2.1, 22.5), (2.3, 25.2), (3.2, 27.6), (4.4, 29.6)]
GUARDA = [(4.4, 30), (6.4, 30.9), (8.2, 32.7), (9.4, 35.2), (10, 37.8), (10.9, 40), (12.4, 41.6), (14, 42.1)]
BALCAO = (5.2, 8.6)  # semieixos da guarda redonda, com centro na rua
PATIO = (4.7, 4.4)  # piso no pé do muro redondo


def suave(pts, n=24):
    """Curva que passa por todos os pontos (Catmull-Rom)."""
    p = [pts[0]] + list(pts) + [pts[-1]]
    saida = []
    for a, b_, c, e in zip(p, p[1:], p[2:], p[3:]):
        for k in range(n):
            u = k / n
            saida.append(tuple(.5 * (2 * q + (r - o) * u + (2 * o - 5 * q + 4 * r - s) * u * u
                                     + (3 * q - o - 3 * r + s) * u ** 3) for o, q, r, s in zip(a, b_, c, e)))
    return saida + [tuple(pts[-1])]


def em_px(pts, lado=1):
    return [((EIXO + lado * x - FRENTE[0]) * T, (y - FRENTE[1]) * T) for x, y in pts]


def guarda(t, pts, face=None):
    """Balaustrada que segue uma curva. `face(x)` dá a linha do chão do muro de pedra embaixo dela."""
    pts = np.array(pts, np.float32)
    passo = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    n = int(passo[-1] * 2)
    s = np.linspace(0, passo[-1], n)
    linha = np.stack([np.interp(s, passo, pts[:, k]) for k in (0, 1)], 1)
    xa, ya = np.floor(linha.min(0) - 6).astype(int)
    xb, yb = np.ceil(linha.max(0) + 7).astype(int)
    yy, xx = np.mgrid[ya:yb, xa:xb]
    dist = (xx[..., None] + .5 - linha[:, 0]) ** 2 + (yy[..., None] + .5 - linha[:, 1]) ** 2
    perto = dist.argmin(-1)
    raio = np.sqrt(dist.min(-1))
    tampa = raio <= 3.6
    onde = s[perto]
    for y, x in zip(*np.nonzero(tampa)):  # corpo: a tampa puxada para baixo
        X, Y = xa + x, ya + y
        if y + 1 < tampa.shape[0] and tampa[y + 1, x]:
            continue
        fim = 13
        if face:
            chao = face(X)
            for k in range(13, int(chao) - Y):
                fiada, junta = (Y + k) // 6, (Y + k) % 6
                borda = junta == 0 or (X + fiada % 2 * 7) % 14 == 0
                t.p(X, Y + k, ROSADO[1] if borda else ROSADO[3] if junta == 1 else ROSADO[2])
            if chao > Y + 13:
                t.r(X, int(chao) - 3, 1, 3, NATA[1])
        for k in range(1, fim):
            q = onde[y, x] % 5
            t.p(X, Y + k, ROSADO[0] if k == 1 or (q >= 3 and k < 10) else NATA[1] if k == 12
                else NATA[2] if k >= 10 or q < 2 else NATA[1])
    for y, x in zip(*np.nonzero(tampa)):
        alto = y == 0 or not tampa[y - 1, x] or x == 0 or not tampa[y, x - 1]
        baixo = y + 1 == tampa.shape[0] or not tampa[y + 1, x] or x + 1 == tampa.shape[1] or not tampa[y, x + 1]
        t.p(xa + x, ya + y, NATA[3] if alto else NATA[0] if baixo else NATA[2])


def estatua(t, x, y, lado):
    """Figura de bronze sobre pedestal claro, no meio de um canteiro redondo. (x, y) é o pé."""
    for a, r in ((0, 1), (1, .8)):
        for k in range(18):
            ang = math.tau * (k + a * .5) / 18
            px_, py = x + math.cos(ang) * 22 * r, y - 3 + math.sin(ang) * 11 * r
            if a == 0 or k % 2:
                tufo(t, round(px_), round(py), 5, 4, 700 + k + a * 20)
                if k % 3 != 1:
                    flor(t, round(px_), round(py) - 2, FLORES[2 if k % 2 else 0])
    sombra(t, x - 6, y - 1, 16, 3, 90)
    t.r(x - 7, y - 4, 14, 4, NATA[1])
    t.r(x - 7, y - 4, 14, 1, NATA[3])
    t.r(x - 5, y - 17, 10, 13, NATA[2])
    t.r(x - 5, y - 17, 2, 13, NATA[3])
    t.r(x + 3, y - 17, 2, 13, NATA[1])
    t.r(x - 2, y - 14, 4, 7, NATA[1])
    t.r(x - 7, y - 20, 14, 3, NATA[2])
    t.r(x - 7, y - 20, 14, 1, NATA[3])
    figura(t, x, y - 20, lado)


def figura(t, x, y, lado):
    """Moça de bronze de pé, com um jarro no ombro e a outra mão na cintura. `lado` a espelha."""
    corpo, brilho = Tela(32, 48), Tela(32, 48)
    e = Escultura(corpo, brilho, BRONZE)

    def v(a):
        return 16 + lado * a
    e.membro(v(-3), 45, v(3), 45, 2.4)  # rocha
    e.membro(v(-1), 26, v(-3), 41, 3.6, 4.6, 1)  # saia comprida
    e.membro(v(2), 26, v(4), 41, 3.2, 3.4, 1)
    e.membro(v(-1), 16, v(0), 24, 3.6, 2.8)  # tronco
    e.membro(v(-3), 25, v(4), 27, 1.8, 1.8)  # faixa no quadril
    e.membro(v(-4), 15, v(-8), 20, 1.6, 1.3)  # mão na cintura
    e.membro(v(-8), 20, v(-4), 24, 1.3, 1.2)
    e.membro(v(-1), 9, v(-1), 9, 3.2)  # cabeça
    e.membro(v(-4), 8, v(-5), 10, 1.6)  # coque
    e.membro(v(6), 7, v(6), 11, 3, 2.4)  # jarro
    corpo.r(v(6) - 2, 2, 4, 2, BRONZE[3])
    corpo.r(v(6) - 3, 1, 6, 1, BRONZE[4])
    e.membro(v(3), 15, v(8), 16, 1.6, 1.4)  # braço que o segura
    e.membro(v(8), 16, v(9), 9, 1.4, 1.1)
    corpo.contorna("#141626")
    corpo.im.alpha_composite(brilho.im)
    t.im.alpha_composite(corpo.im, (x - 16, y - 46))


def pontuda(t, x, y, semente, alto=26):
    """Touceira de folhas compridas e pontudas, com até 1,7 m. (x, y) é o pé."""
    p = Tela(48, 36)
    n = 13
    # de fora para o meio: as folhas de fora deitam mais
    for k in sorted(range(n), key=lambda i: -abs(i - n // 2)):
        abre = (k - n // 2) / (n // 2)
        comp = alto * (1 - .28 * abs(abre)) * (.86 + .28 * sorte(semente, k))
        for i in range(round(comp * 1.6)):
            u = i / (comp * 1.6)
            fx = 24 + abre * (3 + 17 * u ** 1.25)
            fy = 33 - comp * (u - .42 * abs(abre) * u ** 3)
            larg = 3 if u < .55 else 2 if u < .85 else 1
            tons = ("#1f5049", "#2f7455", "#5da367") if k % 2 else ("#2f7455", "#4f9a5c", "#9ccd74")
            p.r(round(fx) - larg // 2, round(fy), larg, 1, tons[0])
            p.p(round(fx) - larg // 2 + (larg > 2), round(fy), tons[1 if u < .45 else 2])
    p.r(19, 32, 11, 2, "#1f5049")
    p.contorna("#173a3a")
    sombra(t, x - 13, y - 1, 26, 3, 70)
    t.im.alpha_composite(p.im, (x - 24, y - 34))


def dentro(mascara_pts, w, h):
    m = Image.new("L", (w, h))
    ImageDraw.Draw(m).polygon([(round(x), round(y)) for x, y in mascara_pts], fill=255)
    return m


def frente():
    """Dois gramados com sebe, escadaria dupla e o muro redondo com nicho entre as escadas."""
    x0, y0, x1, y1 = FRENTE
    w, h = (x1 - x0) * T, (y1 - y0) * T
    t = Tela(w, h)
    cx = (EIXO - x0) * T
    ys, xs = np.mgrid[0:h, 0:w] + .5
    dx, dy = (xs - cx) / T, (h - ys) / T  # metros a partir do pé da escada
    contorno = suave(BORDA_JARDIM) + suave(GUARDA)

    # escadas: cada degrau é um raio que sai do meio do muro redondo
    ang = np.degrees(np.arctan2((dy + .6) / 1.45, np.abs(dx)))
    escada = dentro(em_px(suave(GUARDA)) + em_px([(14, 44)]) + em_px([(14, 44)], -1)
                    + em_px(suave(GUARDA), -1)[::-1], w, h)
    escada = (np.asarray(escada) > 0) & (ang < 63) & ((dx / BALCAO[0]) ** 2 + (dy / BALCAO[1]) ** 2 > .96)
    grau = ang / 63 * 21
    fase, n_degrau = grau % 1, grau.astype(int)
    for y, x in zip(*np.nonzero(escada)):
        f, n = fase[y, x], n_degrau[y, x]
        c = PEDRA[1] if f < .22 else "#6c6d82" if f < .36 else PEDRA[4] if f < .5 else PEDRA[3 if n % 2 else 2]
        if f >= .5 and sorte(x // 3, y // 2, 61) > .93:
            c = PEDRA[2]
        t.p(x, y, c)

    # patamar claro entre os gramados e o alto da escada
    patamar = np.asarray(dentro(em_px(contorno) + em_px(contorno, -1)[::-1], w, h)) > 0
    patamar &= ~escada & (ang >= 63) & (dy < 25)
    for y, x in zip(*np.nonzero(patamar)):
        fiada = y // 8
        junta = y % 8 == 0 or (x + fiada % 2 * 8) % 16 == 0
        t.p(x, y, "#9a8c8e" if junta else "#c0b0a8" if sorte(x // 16 + fiada, fiada, 33) < .5 else "#b8a8a2")

    # gramados
    folhas = ladrilha({v: grama(v) for v in range(6)}, w, h, lambda i, j: int(sorte(i, j, 43) * 6))
    for lado in (1, -1):
        borda = em_px(contorno, lado) + em_px([(18.1, 42.4), (18.1, 19)], lado)
        m = dentro(borda, w, h)
        t.im.paste(folhas, (0, 0), m)
        ImageDraw.Draw(t.im).line(em_px(suave(BORDA_JARDIM), lado), fill=rgba(PEDRA[3]), width=3)
        verde = np.asarray(m) > 0
        for y, x in zip(*np.nonzero(verde)):
            if math.sin(x / 23) + math.sin(y / 17 + x / 41) > .75 and (x * 7 + y * 3) % 5:
                r, g, bb, a = t.px[int(x), int(y)]
                t.px[int(x), int(y)] = (min(255, r + 8), min(255, g + 10), bb + 4, a)
        # sebe em toda a borda, com flores alaranjadas
        cerca = suave([(17.2, 40.9), (17.2, 35), (17.2, 28), (17.2, 22), (17.1, 20.5), (16.6, 20.1), (14, 20), (9, 20),
                       (5.4, 20), (3.5, 20.8), (2.9, 22.6),
                       (3.1, 25), (4, 27.3), (5.4, 29.2), (7.3, 30.2), (9.2, 32), (10.4, 34.8), (11, 37.4),
                       (12, 39.6), (13.6, 41), (15.2, 41.2), (16.6, 41.2)])
        pts = np.array(em_px(cerca, lado))
        passo = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
        moitas = []
        for k, s in enumerate(np.arange(0, passo[-1], 9.5)):
            moitas.append((round(np.interp(s, passo, pts[:, 1])), round(np.interp(s, passo, pts[:, 0])), k))
        for y, x, k in sorted(moitas):
            t.r(x - 6, y + 4, 13, 3, "#234f42")
            tufo(t, x, y, 7, 6, 300 + k)
            if k % 2:
                flor(t, x - 2, y - 3, FLORES[2])
                flor(t, x + 3, y - 1, FLORES[2 if k % 4 == 1 else 0])
        for k, (a, c) in enumerate(((6.5, 26.5), (13.8, 28.6), (12.6, 35.2), (15, 38.4), (7.8, 22.8), (15, 23))):
            x, y = (round(v) for v in em_px([(a, c)], lado)[0])
            pontuda(t, x, y, 40 + k, 27 if k < 4 else 24)
        x, y = em_px([(10.4, 26)], lado)[0]
        estatua(t, round(x), round(y), lado)

    # guarda de fora, com pilares
    for lado in (1, -1):
        guarda(t, em_px(suave(GUARDA), lado))
        for k in (0, 3, 5):
            x, y = em_px([GUARDA[k]], lado)[0]
            pilar(t, round(x) - 8, round(y) - 9, 26)

    # muro redondo: pátio no nível da rua, parede de pedra, nicho e guarda em cima
    def chao(x):
        k = 1 - ((x + .5 - cx) / T / PATIO[0]) ** 2
        return h - PATIO[1] * T * math.sqrt(k) if k > 0 else 0

    dentro_do_arco = (dx / BALCAO[0]) ** 2 + (dy / BALCAO[1]) ** 2 <= 1
    for y, x in zip(*np.nonzero(dentro_do_arco)):
        junta = (x - cx) % 16 == 0 or y % 16 == 0
        t.p(x, y, "#8f8590" if junta else "#a89ca0")
    arco = [(cx + BALCAO[0] * T * math.cos(a), h - 8 - (BALCAO[1] * T - 8) * math.sin(a))
            for a in np.linspace(0, math.pi, 160)]
    guarda(t, arco, chao)
    base = int(chao(cx))
    sombra(t, cx - 44, base, 88, 4, 60)
    t.r(cx - 11, base - 38, 22, 38, NATA[2])  # nicho
    t.r(cx - 11, base - 38, 22, 2, NATA[3])
    t.r(cx + 10, base - 38, 1, 38, NATA[0])
    for i in range(14):
        yy = base - 33 + curva(i, 14, "pleno")
        t.r(cx - 7 + i, yy, 1, base - yy, "#3d3350" if i < 3 else "#55506e")
        t.p(cx - 7 + i, yy, "#2a2440")
    for yy in range(base - 24, base - 2, 5):
        t.r(cx - 4, yy, 10, 1, "#6e6a88")
    t.r(cx - 13, base - 2, 26, 2, NATA[3])
    for a in (0, 48, 80, 112, 159):
        x, y = arco[a]
        pilar(t, round(x) - 8, min(h - 24, round(y) - 9), 24)
    return Peca(t.im, (0, h))


def calcada():
    """Faixa clara de pedra desenhada no piso em volta do prédio, com a frente arredondada."""
    x0, y0, x1, y1 = d.TEATRO["corpo"]
    p0, _, p1, p3 = d.TEATRO["portico"]
    X, Y = x0 - 2, y0 + 5
    w, h = (x1 + 2 - X) * T, (p3 + 3 - Y) * T
    m = Image.new("L", (w, h))
    lapis = ImageDraw.Draw(m)
    lapis.rounded_rectangle((8, 8, w - 9, (y1 + 1.6 - Y) * T), 26, fill=255)
    lapis.rounded_rectangle(((p0 - 2.6 - X) * T, (y1 - Y) * T, (p1 + 2.6 - X) * T, (p3 + 2 - Y) * T), 34, fill=255)
    m = np.pad(np.asarray(m) > 0, 5)
    t = Tela(w, h)
    for y in range(h):
        for x in range(w):
            if m[y + 5, x + 5]:
                beira = 0 if not (m[y + 4, x + 5] and m[y + 6, x + 5] and m[y + 5, x + 4] and m[y + 5, x + 6]) else \
                    1 if not (m[y + 1, x + 5] and m[y + 9, x + 5] and m[y + 5, x + 1] and m[y + 5, x + 9]) else 2
                fiada = y // 8
                junta = y % 8 == 0 or (x + fiada % 2 * 5) % 12 == 0
                claro = sorte(x // 12, fiada, 71)
                t.p(x, y, "#85787f" if beira == 0 else "#e2d5c2" if beira == 1 else "#a3969a" if junta
                    else "#c4b5ac" if claro < .4 else "#bbaca6")
    return Peca(t.im, (0, h)), X, p3 + 3


def celulas_fechadas():
    """Blocos de 1 m que os gramados e as guardas ocupam, em faixas: são os JARDINS da planta."""
    x0, y0, x1, y1 = FRENTE
    w, h = (x1 - x0) * T, (y1 - y0) * T
    m = Image.new("L", (w, h))
    lapis = ImageDraw.Draw(m)
    for lado in (1, -1):
        lapis.polygon(em_px(suave(BORDA_JARDIM) + suave(GUARDA) + [(18.1, 42.4), (18.1, 19)], lado), fill=255)
        lapis.line([(x, y + 5) for x, y in em_px(suave(GUARDA), lado)], fill=255, width=16)
    cx = (EIXO - x0) * T
    a, b = BALCAO[0] * T + 6, BALCAO[1] * T + 4
    lapis.ellipse((cx - a, h - b, cx + a, h + b), fill=255)
    a, b = PATIO[0] * T - 6, PATIO[1] * T
    lapis.ellipse((cx - a, h - b, cx + a, h + b), fill=0)
    cheio = np.asarray(m).reshape(h // T, T, w // T, T).mean((1, 3)) / 255 > .3
    faixas = []
    for j, linha in enumerate(cheio):
        i = 0
        while i < len(linha):
            f = i
            while f < len(linha) and linha[f]:
                f += 1
            if f > i:
                faixas.append((x0 + i, y0 + j, x0 + f, y0 + j + 1))
            i = f + 1
    juntas = []
    for r in faixas:  # empilha faixas iguais
        k = next((q for q, o in enumerate(juntas) if (o[0], o[2], o[3]) == (r[0], r[2], r[1])), None)
        if k is None:
            juntas.append(r)
        else:
            juntas[k] = juntas[k][:3] + (r[3],)
    return juntas
