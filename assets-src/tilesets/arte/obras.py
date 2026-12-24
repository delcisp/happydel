"""Obras do Largo: palco, quiosques, balaustradas, jardins, escadas, grades e verdes. Sem texto nem marca."""
import math

from PIL import Image, ImageDraw

import pisos
from barracas import CREME, TABUA, copo
from base import T, Peca, Tela, ladrilha, rgba, sorte
from casario import BARRO, LUZ, escurece, telha
from praca import CASCA, FERRO, FOLHA, PEDRA, cadeira

ROSADO = ("#6b3145", "#96495a", "#bd6a72", "#d88f8c")
NATA = ("#9a8288", "#c9b3a4", "#ecdcb8", "#fbf0d4")
TINTA = ("#123a3c", "#1d5a4c", "#2a7a5c", "#46996e", "#7cc48c")  # verde dos quiosques
BRANCO = ("#6f7694", "#aeb4c8", "#e2e4ea", "#ffffff")
MATO = ("#14262f", "#1a3238", "#213f41", "#294b48", "#315650")
CONTORNO_VERDE = "#122637"
PINK = ("#a52a68", "#ff5fa2", "#ffc4dc")
AMBAR = ("#c86a28", "#ffb347", "#ffe6a8")


# --- Verdes --------------------------------------------------------------------
def tufo(t, cx, cy, rx, ry, semente, cores=FOLHA):
    """Moita de folhas, clara em cima e escura embaixo, como os tufos da árvore."""
    for y in range(-ry, ry + 1):
        for x in range(-rx, rx + 1):
            if (x / rx) ** 2 + (y / ry) ** 2 < .82:
                t.p(cx + x, cy + y, cores[0] if y > ry * .35 else cores[1])
    folhas = []
    for k in range(rx * ry // 2):
        ang, raio = sorte(semente, k, 3) * math.tau, math.sqrt(sorte(semente, k, 4))
        x, y = math.cos(ang) * raio, math.sin(ang) * raio
        luz = -y * 1.15 - x * .45 + (sorte(semente, k, 5) - .5) * .5
        tom = 0 if luz < -.65 else 1 if luz < -.05 else 2 if luz < .55 else 3 if luz < 1.05 else 4
        folhas.append((tom, round(cx + x * rx), round(cy + y * ry), k % 2))
    for tom, x, y, vira in sorted(folhas):
        t.r(x - 1, y, 3, 1, cores[tom])
        t.p(x + (1 if vira else -1), y + 1, cores[tom])
        t.p(x, y + 1, cores[tom])


def arvore_grande(i=0):
    """Copa de 7 x 5 tiles sobre tronco grosso, para as árvores de tamanho 2."""
    w, h, m = 124, 132, 62
    t = Tela(w, h)
    for y in range(76, 128):
        meia = 7 if y < 114 else 7 + (y - 112) // 2
        for x in range(-meia, meia + 1):
            c = CASCA[2] if x < -1 else CASCA[1] if x < meia - 2 else CASCA[0]
            if (x * 5 + (y // 6) * 3) % 8 == 0:
                c = CASCA[0]
            elif x == -meia + 1:
                c = CASCA[3]
            t.p(m + x, y, c)
    for lado in (-1, 1):
        for k in range(30):
            t.r(m + lado * (3 + k) - 3, 94 - k, 6, 4, CASCA[1 if lado < 0 else 0])
            t.p(m + lado * (3 + k) - 3, 94 - k, CASCA[2])
    tufos = ((60, 16, 20, 13), (36, 22, 18, 13), (86, 23, 18, 13), (62, 32, 22, 13), (20, 39, 16, 12),
             (103, 41, 16, 12), (42, 46, 20, 13), (80, 47, 21, 13), (17, 57, 14, 10), (60, 62, 20, 12),
             (105, 60, 14, 10), (36, 70, 17, 11), (86, 70, 18, 11), (60, 78, 15, 9))
    for n, (cx, cy, rx, ry) in enumerate(tufos):
        dx, dy = round((sorte(i, n, 1) - .5) * 6), round((sorte(i, n, 2) - .5) * 5)
        tufo(t, cx + dx, cy + dy, rx, ry, i * 40 + n)
    t.contorna(CONTORNO_VERDE)
    return Peca(t.im, (m, 128), None, (0, -5, 52, 16))


def folhagem(largura, altura, cores=FOLHA):
    """Copas fechadas até as bordas do terreno, com sombra entre elas."""
    w, h = largura * T, altura * T
    t = Tela(w, h, cores[0])
    n = 0
    for j, y in enumerate(range(5, h + 10, 14)):
        for x in range(-4 + (j % 2) * 12, w + 12, 24):
            n += 1
            v = sorte(largura, altura, n, 21)
            if v < .07:  # clareira escura
                continue
            tons = cores if v < .62 else (cores[0], cores[0], cores[1], cores[2], cores[3])
            cx, cy = x + round(v * 9) - 4, y + round(sorte(n, 22) * 6) - 3
            rx, ry = 14 + int(sorte(n, 23) * 5), 10 + int(sorte(n, 24) * 4)
            tufo(t, cx, cy, rx + 3, ry + 3, n + 900, (cores[0],) * 5)  # vão escuro entre as copas
            tufo(t, cx, cy, rx, ry, n, tons)
    ImageDraw.Draw(t.im).rectangle((0, 0, w - 1, h - 1), outline=rgba(CONTORNO_VERDE))
    return Peca(t.im, (0, h))


def lote(largura, altura):
    """Quintal escuro e fechado: mato quase sem contraste, que não convida a entrar."""
    return folhagem(largura, altura, MATO)


def flor(t, x, y, cor):
    t.r(x - 1, y, 3, 1, cor)
    t.r(x, y - 1, 1, 3, cor)
    t.p(x, y, "#f6d98a")


FLORES = ("#d9789a", "#e8c7cf", "#d98f6a")


def planta():
    """Moita baixa de um bloco."""
    t = Tela(24, 24)
    tufo(t, 7, 15, 6, 5, 3)
    tufo(t, 16, 15, 6, 5, 4)
    tufo(t, 12, 11, 8, 7, 5)
    tufo(t, 12, 17, 7, 4, 6)
    for x, y, c in ((7, 11, 0), (15, 8, 1), (17, 14, 0)):
        flor(t, x, y, FLORES[c])
    t.contorna(CONTORNO_VERDE)
    return Peca(t.im, (12, 22), None, (0, -2, 10, 4))


def grama(v):
    t = Tela(T, T, "#3b7a50")
    for k in range(7):
        x, y = int(sorte(v, k, 41) * 15), int(sorte(v, k, 42) * 14)
        t.p(x, y, "#4b8d58" if k % 2 else "#316b4a")
        t.p(x, y + 1, "#316b4a")
    return t.im


def jardim(largura, altura, semente=0):
    """Gramado com meio-fio de pedra, canteiro oval no meio e moitas soltas perto das bordas."""
    w, h = largura * T, altura * T
    tiles = {v: grama(v) for v in range(6)}
    t = Tela(w, h)
    t.im.paste(ladrilha(tiles, w, h, lambda i, j: int(sorte(i, j, semente, 43) * 6)))
    cx, cy, rx, ry = w // 2, h // 2, w * .24, h * .2
    for y in range(h):
        for x in range(w):
            r = math.hypot((x - cx) / rx, (y - cy) / ry)
            r2 = math.hypot((x - cx) / (rx + 3), (y - cy) / (ry + 3))
            sombra = math.hypot((x - cx) / (rx + 5), (y - 3 - cy) / (ry + 5))
            if r < 1:
                t.p(x, y, "#4a3440" if sorte(x // 2, y, 44) < .8 else "#5d424a")
            elif r2 < 1:
                t.p(x, y, PEDRA[3] if y < cy else PEDRA[2])
            elif sombra < 1:
                t.p(x, y, "#2a5c45")
            elif (math.sin(x / 23 + semente) + math.sin(y / 17 + x / 41)) > .75 and t.px[x, y] == rgba("#3b7a50"):
                t.p(x, y, "#418354")  # manchas largas de grama clara
    itens = []
    k = 0
    for raio, a, b, florida in ((.8, 6, 5, .8), (.42, 8, 6, .3), (0, 10, 8, 0)):  # canteiro em anéis
        n = max(1, round(math.pi * (rx + ry) * raio / 13))
        for i in range(n):
            k += 1
            ang = math.tau * (i + (sorte(semente, k, 45) - .5) * .5) / n
            itens.append((round(cy - 1 + math.sin(ang) * raio * ry), round(cx + math.cos(ang) * raio * rx), a, b, k, florida))
    for k in range(round((largura + altura) * .8)):  # moitas em volta
        a, b = sorte(semente, k, 47), 15 + int(sorte(semente, k, 48) ** 2 * 20)
        lado = k % 4
        x = (b, w - b)[lado] if lado < 2 else round(12 + a * (w - 24))
        y = round(12 + a * (h - 24)) if lado < 2 else (b, h - b)[lado - 2]
        if math.hypot((x - cx) / (rx + 14), (y - cy) / (ry + 14)) > 1:
            itens.append((y, x, 7 + int(sorte(k, 49) * 5), 6 + int(sorte(k, 50) * 3), 90 + k, .3))
    for y, x, a, b, k, florida in sorted(itens):
        for xx in range(-a, a + 1):  # sombra no gramado
            for yy in range(b - 2, b + 3):
                if (xx / a) ** 2 + ((yy - b + 1) / 4) ** 2 < 1:
                    t.p(x + xx + 1, y + yy, "#234f42" if k >= 90 else "#34263a")
        tufo(t, x, y, a, b, semente * 500 + k)
        if sorte(semente, k, 51) < florida:
            cor = FLORES[int(sorte(semente, k // 3, 52) * 3)]
            for n in range(2 + k % 2):
                flor(t, x + round((sorte(k, n, 53) - .5) * a * 1.3), y - 1 - round(sorte(k, n, 54) * b * .7), cor)
    for y in range(h):  # meio-fio
        for x in range(w):
            borda = min(x, y, w - 1 - x, h - 1 - y)
            if borda < 3:
                junta = (x if min(y, h - 1 - y) < 3 else y) % T == 0
                t.p(x, y, PEDRA[1] if junta or borda == 2 else PEDRA[3] if borda == 0 else PEDRA[2])
            elif borda == 3 and y < h - 4 and x < w - 4:
                t.p(x, y, "#2a5c45")
    return Peca(t.im, (0, h))


# --- Pedra e metal ---------------------------------------------------------------
def pilar(t, x, y, h):
    """Pilar de 16 px de largura: tampa creme vista de cima e face rosa."""
    t.r(x, y, 16, h, ROSADO[2])
    t.r(x, y, 16, 9, NATA[2])
    t.r(x, y, 16, 1, NATA[3])
    t.r(x, y, 1, 9, NATA[3])
    t.r(x + 15, y, 1, 9, NATA[1])
    t.r(x + 4, y + 2, 8, 5, NATA[1])
    t.r(x + 5, y + 3, 7, 4, NATA[3])
    t.r(x, y + 8, 16, 1, NATA[1])
    t.r(x, y + 9, 16, 1, ROSADO[0])
    t.r(x + 1, y + 10, 1, h - 11, ROSADO[3])
    t.r(x + 14, y + 10, 2, h - 11, ROSADO[1])
    if h > 24:  # almofada
        t.r(x + 4, y + 13, 8, h - 19, ROSADO[1])
        t.r(x + 5, y + 14, 7, h - 20, ROSADO[3])
        t.r(x + 5, y + 14, 6, h - 21, ROSADO[2])
    t.r(x, y + h - 3, 16, 3, NATA[1])
    t.r(x, y + h - 1, 16, 1, NATA[0])


def divide(tamanho, passo=64):
    """Posições de pilares de 16 px: um em cada ponta e os do meio em intervalos iguais."""
    n = max(1, round((tamanho - T) / passo)) if tamanho > 2 * T else 1
    return [round((tamanho - T) * k / n) for k in range(n + 1)] if tamanho > T else [0]


def muro_deitado(t, x0, y0, w, h):
    t.r(x0, y0, w, T, ROSADO[0])
    t.r(x0, y0, w, 4, NATA[2])
    t.r(x0, y0, w, 1, NATA[3])
    t.r(x0, y0 + 4, w, 1, NATA[0])
    for x in range(x0 + 1, x0 + w, 5):  # balaústres bojudos
        t.r(x + 1, y0 + 5, 2, 8, NATA[2])
        t.r(x, y0 + 7, 4, 3, NATA[2])
        t.r(x + 2, y0 + 5, 1, 8, NATA[1])
        t.r(x + 3, y0 + 7, 1, 3, NATA[1])
    t.r(x0, y0 + 13, w, 3, NATA[1])
    t.r(x0, y0 + 13, w, 1, NATA[3])
    if h > T:  # parede embaixo da balaustrada
        t.r(x0, y0 + T, w, h - T, ROSADO[2])
        t.r(x0, y0 + T, w, 1, ROSADO[0])
        for j, y in enumerate(range(y0 + T + 1, y0 + h - 3, 6)):
            t.r(x0, y + 5, w, 1, ROSADO[1])
            for x in range(x0 + (j % 2) * 8, x0 + w, 16):
                t.r(x, y, 1, 5, ROSADO[1])
                t.r(x + 1, y, 6, 1, ROSADO[3])
        t.r(x0, y0 + h - 3, w, 3, NATA[1])
        t.r(x0, y0 + h - 1, w, 1, NATA[0])
    for x in divide(w):
        pilar(t, x0 + x, y0, h)


def muro_em_pe(t, x0, y0, h):
    t.r(x0 + 1, y0, 14, h, ROSADO[1])
    t.r(x0 + 1, y0, 1, h, ROSADO[2])
    t.r(x0 + 13, y0, 2, h, ROSADO[0])
    for y in range(y0, y0 + h, 5):  # pontas dos balaústres dos dois lados do corrimão
        t.r(x0 + 2, y + 1, 11, 3, NATA[1])
        t.r(x0 + 2, y + 1, 11, 1, NATA[2])
    t.r(x0 + 4, y0, 8, h, NATA[2])
    t.r(x0 + 4, y0, 1, h, NATA[3])
    t.r(x0 + 11, y0, 1, h, NATA[0])
    for y in divide(h)[:-1]:
        t.r(x0 + 4, y0 + y + 20, 8, 3, NATA[1])
        pilar(t, x0, y0 + y, 20)
    if h > T:
        pilar(t, x0, y0 + h - 32, 32)
    else:
        pilar(t, x0, y0, h)


def muro(largura, altura):
    """Balaustrada rosa e creme. Há pilar em cada ponta, e por isso dois trechos se emendam na quina.
    Com 2 de altura ganha parede embaixo; a partir de 3 x 3 vira balcão fechado com piso de terraço."""
    w, h = largura * T, altura * T
    t = Tela(w, h)
    if largura >= 3 and altura >= 3:
        t.im.paste(ladrilha(pisos.tiles(), w, h, lambda i, j: ("terraco", i % 2, j % 2)))
        t.im.alpha_composite(Image.new("RGBA", (w - 32, 5), rgba("#1b1a45", 90)), (16, 16))
        t.im.alpha_composite(Image.new("RGBA", (4, h - 53), rgba("#1b1a45", 90)), (16, 21))
        muro_deitado(t, 0, 0, w, T)
        muro_em_pe(t, 0, 0, h)
        muro_em_pe(t, w - T, 0, h)
        muro_deitado(t, 0, h - 32, w, 32)
    elif largura > altura:
        muro_deitado(t, 0, 0, w, h)
    else:
        muro_em_pe(t, 0, 0, h)
    return Peca(t.im, (0, h))


def escada(largura, altura):
    """Degraus de pedra de meio tile, com quina clara, espelho escuro e desgaste no meio."""
    w, h = largura * T, altura * T
    t = Tela(w, h, PEDRA[2])
    for n, y in enumerate(range(0, h, 8)):
        t.r(0, y, w, 5, PEDRA[2])
        t.r(0, y, w, 1, PEDRA[1])  # sombra do degrau de cima
        t.r(0, y + 4, w, 1, PEDRA[4])
        t.r(0, y + 5, w, 3, "#6c6d82")
        t.r(0, y + 7, w, 1, PEDRA[0])
        for x in range((n % 2) * 12 + 6, w, 24):
            t.r(x, y + 1, 1, 6, PEDRA[1])
        for k in range(largura):
            x = int(sorte(n, k, 61) * w)
            t.r(x, y + 2, 2 + k % 3, 1, PEDRA[3] if k % 2 else "#9a979d")
            if sorte(n, k, 62) < .25:
                t.r(x, y + 4, 2, 1, PEDRA[3])
    return Peca(t.im, (0, h))


def bola():
    """Bola de pedra sobre base baixa."""
    t = Tela(18, 20)
    t.r(4, 15, 10, 3, PEDRA[1])
    t.r(4, 15, 10, 1, PEDRA[3])
    for y in range(-7, 8):
        for x in range(-7, 8):
            if x * x + y * y <= 46:
                luz = -x * .6 - y + (sorte(x, y, 63) - .5) * 1.6
                t.p(9 + x, 9 + y, PEDRA[4 if luz > 5.5 else 3 if luz > 1.5 else 2 if luz > -2 else 1 if luz > -5.5 else 0])
    t.contorna("#33344f")
    return Peca(t.im, (9, 19), None, (1, -2, 9, 4))


def grade(largura, altura):
    """Grade branca de metal, 1,5 m de altura."""
    if largura >= altura:
        w = largura * T
        t = Tela(w, 26)
        for x in range(2, w, 4):
            t.r(x, 3, 1, 19, BRANCO[2])
            t.p(x, 2, BRANCO[3])
        for y in (5, 19):
            t.r(0, y, w, 2, BRANCO[2])
            t.r(0, y + 1, w, 1, BRANCO[1])
        for x in [min(w - 3, k) for k in range(0, w + 1, 32)]:
            t.r(x, 1, 3, 24, BRANCO[2])
            t.r(x, 1, 1, 24, BRANCO[3])
            t.r(x + 2, 2, 1, 23, BRANCO[0])
            t.r(x - 1, 23, 5, 2, BRANCO[1])
        return Peca(t.im, (0, 24), faixa=(0, -2, w, 4))
    h = altura * T
    t = Tela(T, h + 10)
    t.r(10, 8, 1, h, BRANCO[1])  # travessa de baixo
    t.r(11, 8, 1, h, BRANCO[0])
    for y in range(4, h + 1, 4):  # barras vistas quase de perfil
        t.r(6, y, 2, 1, BRANCO[2])
        t.r(8, y + 1, 2, 1, BRANCO[1])
    t.r(5, 2, 2, h, BRANCO[2])
    t.r(5, 2, 1, h, BRANCO[3])
    for y in [min(h - 16, k) for k in range(0, h, 32)]:
        ponta = 24 if y == h - 16 else 6  # só o último mourão aparece inteiro
        t.r(4, y, 5, ponta, BRANCO[2])
        t.r(4, y, 1, ponta, BRANCO[3])
        t.r(8, y + 1, 1, ponta - 1, BRANCO[0])
        t.r(4, y, 5, 1, BRANCO[3])
    t.r(3, h + 7, 7, 2, BRANCO[1])
    return Peca(t.im, (0, h + 8), faixa=(8, -h, 5, h))


# --- Quiosque ----------------------------------------------------------------------
def telhadinho(w, h):
    """Quatro águas de telha que se ajustam a qualquer planta."""
    tiles = {(i, j): telha(i, j) for i in range(4) for j in range(4)}

    def agua(a, b):
        return ladrilha(tiles, a, b, lambda i, j: (i % 4, j % 4))
    frente = agua(w, h)
    lado = agua(h, w).rotate(90, expand=True)
    aguas = [im.load() for im in (frente, escurece(frente, .7), escurece(lado, .92), escurece(lado, .76))]
    t = Tela(w, h)
    for y in range(h):
        for x in range(w):
            dist = sorted((((h - y) / 1.5, 0), ((y + 1) / .7, 1), (x + 1, 2), (w - x, 3)))
            t.px[x, y] = aguas[dist[0][1]][x, y]
            vao = dist[1][0] - dist[0][0]
            if vao < 2:
                t.p(x, y, BARRO[1] if (x + y) % 9 == 0 else BARRO[4] if vao < 1 else BARRO[3])
    t.r(0, h - 1, w, 1, BARRO[0])
    return t.im


def quiosque(largura, profundidade):
    """Quiosque verde fechado: porta de enrolar abaixada e uma lâmpada em cima."""
    m, w, pe_direito = 5, largura * T, 44
    fundo = profundidade * T
    alto = fundo + pe_direito
    t, b = Tela(w + 2 * m, alto + 2), Tela(w + 2 * m, alto + 2)
    topo = alto - pe_direito
    t.r(m, topo, w, pe_direito, TINTA[2])
    for x in range(m, m + w, 6):
        t.r(x, topo, 1, pe_direito, TINTA[1])
        t.r(x + 1, topo, 1, pe_direito, TINTA[3])
    portas = 2 if largura >= 5 else 1
    vao = w // portas
    for k in range(portas):
        x, larg = m + k * vao + 6, vao - 12
        t.r(x - 2, topo + 11, larg + 4, 33, TINTA[0])
        t.r(x - 2, topo + 11, larg + 4, 1, TINTA[4])
        t.r(x - 1, topo + 12, larg + 2, 4, TINTA[3])  # caixa da porta
        t.r(x - 1, topo + 15, larg + 2, 1, TINTA[1])
        for y in range(topo + 17, alto - 4, 3):
            t.r(x, y, larg, 1, TINTA[4])
            t.r(x, y + 1, larg, 1, TINTA[3])
            t.r(x, y + 2, larg, 1, TINTA[1])
        t.r(x, alto - 6, larg, 3, TINTA[3])
        t.r(x, alto - 6, larg, 1, TINTA[4])
        t.r(x + larg // 2 - 2, alto - 5, 4, 1, FERRO[0])
    for x in (m, m + w - 3):
        t.r(x, topo, 3, pe_direito, TINTA[3])
        t.r(x, topo, 1, pe_direito, TINTA[4])
        t.r(x + 2, topo, 1, pe_direito, TINTA[1])
    t.r(m, alto - 3, w, 3, PEDRA[1])
    t.r(m, alto - 3, w, 1, PEDRA[3])
    t.r(m, topo, w, 7, TINTA[0])  # sombra do beiral
    t.im.alpha_composite(telhadinho(w + 2 * m - 2, topo + 3), (1, 1))
    t.contorna()
    cx = m + w // 2
    t.r(cx - 3, topo + 4, 6, 2, FERRO[0])
    for raio, forca in ((13, 34), (8, 46)):
        ImageDraw.Draw(b.im).ellipse((cx - raio, topo + 9 - raio, cx + raio - 1, topo + 8 + raio), fill=rgba(LUZ[1], forca))
    b.r(cx - 2, topo + 6, 4, 1, LUZ[2])
    b.r(cx - 3, topo + 7, 6, 2, LUZ[3])
    b.r(cx - 2, topo + 9, 4, 1, LUZ[1])
    return Peca(t.im, (m, alto + 1), b.im, faixa=(w, 6 - fundo, 6, fundo - 6))


# --- Palco -----------------------------------------------------------------------
METAL = ("#2b2d48", "#5d6284", "#959bb8", "#d3d8e6")
PANO = ("#1c1430", "#2a1c40", "#3b2852", "#523766")


def trelica(t, x, y, w, h):
    """Treliça de tubo: dois montantes e diagonais, em pé ou deitada."""
    em_pe = h > w
    comp, larg = max(w, h), min(w, h)

    def r(a, b, c, d, cor):
        t.r(*((x + b, y + a, d, c) if em_pe else (x + a, y + b, c, d)), cor)
    r(0, 0, comp, larg, METAL[0])
    for a in range(comp):
        k = a % (2 * (larg - 3))
        r(a, 1 + min(k, 2 * (larg - 3) - k), 1, 2, METAL[1])
    for b in (0, larg - 2):
        r(0, b, comp, 2, METAL[2])
        r(0, b, comp, 1, METAL[3])


def caixa(t, x, y, w, h):
    """Caixa de som com dois falantes."""
    t.r(x, y, w, h, "#25233a")
    t.r(x, y - 3, w, 3, "#4c4a68")
    t.r(x, y, 1, h, "#3d3b57")
    t.r(x + 2, y + 2, w - 4, h - 4, "#1a1829")
    d = ImageDraw.Draw(t.im)
    raio = w // 2 - 4
    for cy, a in ((y + 3 + raio // 2, raio // 2 + 1), (y + h - 4 - raio, raio)):
        cx = x + w // 2
        d.ellipse((cx - a, cy - a, cx + a - 1, cy + a - 1), fill=rgba("#5b5878"))
        d.ellipse((cx - a + 1, cy - a + 1, cx + a - 2, cy + a - 2), fill=rgba("#33314b"))
        t.r(cx - 1, cy - 1, 2, 2, "#8482a3")


def palco():
    """Palco montado de 9 x 6 m: cobertura de lona, treliça, cortina, piso de madeira e luzes. Ninguém em cima."""
    w, h = 144, 196
    piso, borda = 110, 176  # onde o piso começa e termina
    t, b = Tela(w, h), Tela(w, h)
    # cortina escura em pregas
    t.r(6, 40, w - 12, piso - 40, PANO[1])
    for x in range(6, w - 6):
        k = (x + round(2 * math.sin(x / 9))) % 9
        t.r(x, 40, 1, piso - 40, PANO[(0, 1, 2, 3, 2, 2, 1, 1, 0)[k]])
        t.p(x, piso - 1 - (k in (3, 4)), PANO[0])
    t.r(6, 40, w - 12, 9, PANO[0])
    # piso de tábuas ao comprido
    for y in range(piso, borda):
        for x in range(2, w - 2):
            n, m = divmod(y - piso, 6)
            c = TABUA[2] if n % 3 else "#8a573b"
            if m == 5 or (x + n * 37) % 52 == 0:
                c = TABUA[1]
            elif m == 0:
                c = TABUA[3]
            elif sorte(x // 5, y, 71) > .93:
                c = TABUA[1]
            t.p(x, y, c)
    t.r(2, piso, w - 4, 4, TABUA[0])
    t.r(0, borda - 2, w, 2, TABUA[4])
    # saia do palco, com travessas e pés
    t.r(0, borda, w, h - borda, PANO[1])
    t.r(0, borda, w, 3, METAL[0])
    for x in range(0, w, 8):
        t.r(x, borda + 3, 3, h - borda - 4, PANO[2])
        t.r(x + 6, borda + 3, 2, h - borda - 4, PANO[0])
    t.r(0, h - 2, w, 2, "#15101f")
    # retornos no chão e caixas dos lados
    for x in (48, 78):
        t.r(x, borda - 11, 18, 4, "#4c4a68")
        t.r(x - 1, borda - 7, 20, 6, "#25233a")
        t.r(x + 1, borda - 6, 16, 4, "#33314b")
        for k in range(2, 16, 3):
            t.r(x + k, borda - 6, 1, 4, "#1a1829")
    for x in (13, w - 35):
        caixa(t, x, 112, 22, 24)
        caixa(t, x, 137, 22, 36)
    # torres e viga da frente
    for x in (0, w - 10):
        trelica(t, x, 34, 10, borda - 32)
        t.r(x, borda - 1, 10, 3, METAL[1])
        t.r(x, borda - 1, 10, 1, METAL[3])
    trelica(t, 0, 32, w, 9)
    # lona da cobertura, em gomos, com babado
    for y in range(32):
        recuo = max(0, 7 - y // 3)
        for x in range(recuo, w - recuo):
            gomo = (x - recuo) * 6 / (w - 2 * recuo) % 1
            t.p(x, y, "#7d3a68" if gomo < .05 else "#c4628c" if gomo < .12 else "#a94a7a" if y > 5 + gomo * 4 else "#c4628c")
    t.r(0, 27, w, 1, "#5e2a55")
    for x in range(0, w, 8):
        t.r(x, 28, 8, 5, "#8d3b6b")
        t.r(x + 1, 33, 6, 1, "#8d3b6b")
        t.r(x + 7, 28, 1, 5, "#5e2a55")
    # refletores: corpo na treliça, facho e mancha no piso
    luzes = ((22, 44, PINK), (47, 58, AMBAR), (72, 72, PINK), (97, 86, AMBAR), (122, 100, PINK))
    for x, alvo, (_, cor, _) in luzes:
        camada = Image.new("RGBA", (w, h))
        d = ImageDraw.Draw(camada)
        d.polygon(((x - 3, 50), (x + 3, 50), (alvo + 8, 150), (alvo - 8, 150)), fill=rgba(cor, 34))
        d.polygon(((x - 2, 50), (x + 2, 50), (alvo + 4, 150), (alvo - 4, 150)), fill=rgba(cor, 58))
        d.ellipse((alvo - 9, 145, alvo + 9, 156), fill=rgba(cor, 70))
        d.ellipse((alvo - 6, 147, alvo + 6, 154), fill=rgba(cor, 110))
        b.im.alpha_composite(camada)
    for x in (13, w - 35):  # as caixas ficam na frente do facho
        b.im.paste((0, 0, 0, 0), (x, 109, x + 22, 173))
    for x, _, (e, m, c) in luzes:
        t.r(x - 1, 39, 2, 4, METAL[1])
        t.r(x - 4, 42, 8, 6, "#1a1829")
        t.r(x - 4, 42, 8, 1, METAL[2])
        b.r(x - 4, 48, 8, 1, e)
        b.r(x - 3, 48, 6, 3, m)
        b.r(x - 2, 49, 4, 2, c)
    for k, x in enumerate(range(5, w - 3, 9)):  # fita de luz na beira do piso
        e, m, c = (PINK, AMBAR)[k % 2]
        b.r(x - 1, borda + 1, 5, 2, e)
        b.r(x, borda + 1, 3, 2, m)
        b.p(x + 1, borda + 1, c)
    saida, brilho = Tela(w + 2, h + 2), Tela(w + 2, h + 2)
    saida.im.paste(t.im, (1, 1))
    brilho.im.paste(b.im, (1, 1))
    saida.contorna()
    return Peca(saida.im, (1, h + 1), brilho.im, faixa=(0, -2, w, 5))


# --- Objetos soltos -----------------------------------------------------------------
def mesa_guarda_sol():
    """Mesa de 2 x 1 com duas cadeiras e guarda-sol branco, com uma luz pequena embaixo."""
    w, h, m = 64, 78, 32
    t, b = Tela(w, h), Tela(w, h)
    cadeira(t, 11, h - 26, False)
    cadeira(t, 39, h - 26, True)
    t.r(m - 2, 26, 3, h - 42, BRANCO[1])
    t.r(m - 2, 26, 1, h - 42, BRANCO[3])
    t.r(m - 11, h - 23, 22, 11, TABUA[3])
    t.r(m - 11, h - 23, 22, 1, TABUA[4])
    t.r(m - 11, h - 18, 22, 1, TABUA[2])
    t.r(m - 11, h - 12, 22, 3, TABUA[1])
    for x in (m - 10, m + 8):
        t.r(x, h - 9, 2, 6, TABUA[1])
    t.r(m - 2, h - 40, 3, 20, BRANCO[1])
    t.r(m - 2, h - 40, 1, 20, BRANCO[3])
    copo(t, m - 9, h - 24, "v")
    copo(t, m + 4, h - 24, "a")
    # guarda-sol visto um pouco de cima
    for y in range(26):
        meia = round(29 * math.sqrt(1 - ((25 - y) / 27) ** 2))
        for x in range(-meia, meia):
            gomo = x / max(1, meia)
            tons = CREME[2], "#fffaf0", CREME[1], CREME[0]
            c = tons[1] if gomo < -.25 and gomo > -.62 else tons[0] if gomo < .28 else tons[2]
            if min(abs(gomo - g) for g in (-.62, -.25, .28, .66)) * meia < .6:
                c = tons[2] if gomo < .2 else tons[3]
            t.p(m + x, 5 + y, c)
    for k in range(8):
        x0 = m - 29 + round(k * 7.25)
        c = CREME[1] if k < 5 else CREME[0]
        t.r(x0, 31, 7, 3, c)
        t.r(x0 + 1, 34, 5, 1, c)
    t.r(m - 29, 30, 58, 1, CREME[0])
    t.r(m - 1, 2, 2, 4, BRANCO[1])
    t.contorna()
    ImageDraw.Draw(b.im).ellipse((m - 12, 33, m + 11, 53), fill=rgba(LUZ[1], 40))
    b.r(m - 2, 38, 3, 1, LUZ[1])
    b.r(m - 3, 39, 5, 3, LUZ[3])
    b.r(m - 2, 42, 3, 1, LUZ[1])
    return Peca(t.im, (16, h - 3), b.im, (16, -4, 27, 8))


def refletor():
    """Refletor de chão virado para cima, sem colisão."""
    t, b = Tela(28, 30), Tela(28, 30)
    t.r(8, 24, 12, 2, FERRO[1])
    t.r(9, 19, 10, 5, FERRO[1])
    t.r(9, 19, 10, 1, FERRO[3])
    t.r(9, 19, 1, 5, FERRO[2])
    t.r(7, 21, 2, 4, FERRO[2])
    t.r(19, 21, 2, 4, FERRO[0])
    t.contorna()
    d = ImageDraw.Draw(b.im)
    for a, forca in ((13, 26), (9, 34), (5, 50)):
        d.ellipse((14 - a, 18 - a, 13 + a, 17 + a), fill=rgba(LUZ[1], forca))
    b.r(9, 18, 10, 3, LUZ[1])
    b.r(10, 18, 8, 2, LUZ[3])
    return Peca(t.im, (14, 27), b.im, (0, -1, 8, 3))
