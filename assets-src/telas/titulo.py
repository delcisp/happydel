"""Fundo da tela inicial, 480 x 270: o Largo à noite com o Teatro no eixo.

Uso: python3 assets-src/telas/titulo.py
Grava public/assets/ui/titulo-fundo.png. A Del, o letreiro e os textos entram pelo jogo.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(RAIZ / "assets-src/tilesets/arte"), str(RAIZ / "assets-src/tiled")]

from barracas import barraca_boa, barraca_momo  # noqa: E402
from base import CONTORNO, Tela, rgba, sorte  # noqa: E402
from monumento import monumento  # noqa: E402
from obras import arvore_grande, tufo  # noqa: E402
from praca import FERRO, FOLHA, arvore, banco_de_lado  # noqa: E402
from predios import balaustrada, cornija, pilastra, vao  # noqa: E402
from teatro import teatro  # noqa: E402

SAIDA = RAIZ / "public/assets/ui/titulo-fundo.png"
W, H = 480, 270
EIXO = 240
RIO = 48  # linha do horizonte
FUNDO_PRACA = 142
FUGA = 4  # altura do ponto de fuga do calçamento
NOITE = (92, 100, 150)
LAMPADA = (255, 186, 104)
CREME = ("#5d5262", "#97898a", "#c4b6a4", "#e2d6bb", "#f8efd6")
VERDE_CASA = ("#123f47", "#1d5f62", "#2b8580", "#46a697", "#7fcab2")
MADEIRA = ("#3a2230", "#5d3437", "#84503f", "#a8714e", "#c99463")

cena = Image.new("RGBA", (W, H))
luz = Image.new("RGBA", (W, H))  # o que tem luz própria
focos = []  # x, y, raio x, raio y, força


def reduz(im, k):
    """Reduz com o alfa certo e devolve a borda dura, como o resto da arte."""
    w, h = round(im.width * k), round(im.height * k)
    dados = np.asarray(im.convert("RGBa").resize((w, h), Image.Resampling.BOX).convert("RGBA")).copy()
    dados[:, :, 3] = np.where(dados[:, :, 3] > 118, 255, 0)
    return Image.fromarray(dados)


def cola(destino, im, x, y):
    x0, y0 = max(0, -x), max(0, -y)
    x1, y1 = min(im.width, W - x), min(im.height, H - y)
    if x0 < x1 and y0 < y1:
        destino.alpha_composite(im.crop((x0, y0, x1, y1)), (x + x0, y + y0))


def poe(im, brilho, x, y, k=1.0):
    """Cola a peça com o pé em (x, y), centrada. O que fica na frente apaga a luz de trás."""
    if k != 1:
        im = reduz(im, k)
        brilho = reduz(brilho, k) if brilho else None
    x, y = x - im.width // 2, y - im.height
    cola(cena, im, x, y)
    tapa = Image.new("RGBA", (W, H))
    cola(tapa, im, x, y)
    luz.paste((0, 0, 0, 0), (0, 0), tapa.getchannel("A"))
    if brilho:
        cola(luz, brilho, x, y)


# --- Céu, rio e cidade -------------------------------------------------------------
def ceu():
    px = cena.load()
    tons = ("#141c44", "#182250", "#1e2b5e", "#27376d")
    for y in range(RIO):
        for x in range(W):
            faixa = y / RIO * (len(tons) - 1) + (((x + y) % 2) - .5) * .5
            px[x, y] = rgba(tons[min(len(tons) - 1, max(0, round(faixa)))])
    brilha = luz.load()
    for n in range(130):
        x, y = int(sorte(n, 1) * W), int(sorte(n, 2) ** 1.3 * (RIO - 6))
        if 118 < x < 362 and y > 18 or y < 20 and (x < 140 or x > 390):
            continue  # lugar de texto
        brilha[x, y] = rgba(("#8f9bd0", "#c9cff0", "#fff1d0")[n % 3])
        if n % 19 == 0:
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + a < W and 0 <= y + b:
                    brilha[x + a, y + b] = rgba("#6f7cb8")


def rio():
    px, brilha = cena.load(), luz.load()
    for y in range(RIO, 110):
        for x in range(W):
            onda = sorte(x // 5, y, 31) < .16
            px[x, y] = rgba("#34508c" if onda else "#263b74" if y > RIO + 3 else "#304781")
    for x in range(W):  # outra margem
        alto = 2 + round(math.sin(x / 23) + math.sin(x / 9) * .6)
        for y in range(RIO - alto, RIO + 1):
            px[x, y] = rgba("#121b38")
        if sorte(x, 41) < .2:
            brilha[x, RIO - 1] = rgba("#e8a95c")
            for k in range(2, 6, 2):
                brilha[x, RIO + k] = rgba("#8a6a5c")
    barco(346, 42, 0)
    barco(382, 44, 1)
    barco(424, 54, 2)


def barco(x, y, porte):
    """Barco regional de dois andares, com as redes acesas por dentro."""
    larg, andares = ((15, 1), (19, 1), (38, 2))[porte]
    t, b = Tela(larg + 8, 22), Tela(larg + 8, 22)
    base = 16
    t.r(2, base, larg + 3, 1, "#f1e6cf")
    t.r(3, base + 1, larg + 1, 2, "#6d86b8")
    for a in range(andares):
        y0 = base - 5 * (a + 1)
        recuo = 3 + a * 3
        t.r(recuo, y0, larg - a * 5, 1, "#f1e6cf")
        for i in range(recuo, recuo + larg - a * 5):
            b.r(i, y0 + 1, 1, 3, "#ffcf78" if (i - recuo) % 4 else "#6b4a3c")
        t.r(recuo, y0 + 4, larg - a * 5, 1, "#c9bda9")
    t.r(larg // 2, base - 5 * andares - 3, 1, 3, "#c9bda9")
    cola(cena, t.im, x, y)
    cola(luz, b.im, x, y)
    brilha = luz.load()
    for i in range(3, larg, 3):  # reflexo
        for k in range(3 + porte * 2):
            if x + i < W and (i + k) % 2:
                brilha[x + i, y + base + 4 + k] = rgba("#b98a58" if k < 3 else "#6f6070")


def cidade():
    """Telhados baixos à esquerda, atrás das árvores."""
    t, b = Tela(150, 60), Tela(150, 60)
    x = 0
    for n in range(9):
        w, h = 14 + int(sorte(n, 51) * 10), 14 + int(sorte(n, 52) * 13)
        t.r(x, 60 - h, w, h, ("#4a4a78", "#54507c", "#434671")[n % 3])
        for k in range(4):
            t.r(x + k - 1, 60 - h - k, w + 2 - 2 * k, 1, ("#5d3b56", "#6d4560")[k % 2])
        for i in range(3, w - 3, 5):
            for j in range(5, h - 3, 7):
                if sorte(n, i, j) < .45:
                    b.r(x + i, 60 - h + j, 2, 3, "#f0b264")
        x += w + 1
    cola(cena, t.im, 0, 24)
    cola(luz, b.im, 0, 24)


# --- Praça -------------------------------------------------------------------------
def meia_largura(y):
    return 92 + (y - FUNDO_PRACA) * .72


def calcamento():
    """Ondas claras e escuras deitadas, em perspectiva, com a trama das pedrinhas."""
    px = cena.load()
    for y in range(FUNDO_PRACA, H):
        prof = 1 / (y + .5 - FUGA)
        fileira = 9000 * prof
        for x in range(W):
            u = (x + .5 - EIXO) * prof
            dentro = abs(x + .5 - EIXO) - meia_largura(y)
            if dentro > 0:  # calçada lateral de placas
                c = "#8f8078" if dentro > 3 else "#c9b594"
                if dentro > 3 and (int(fileira * .8) + int(u * 26)) % 2:
                    c = "#85766f"
                px[x, y] = rgba(c)
                continue
            onda = fileira * .36 + .62 * math.sin(u * 21)
            clara = onda % 2 < 1
            v = sorte(int(u * 190), int(fileira * 2.4), 61)
            tons = ("#c9b18d", "#d8c19b", "#bda580") if clara else ("#555064", "#4b475b", "#605a6c")
            px[x, y] = rgba(tons[int(v * 3)])


def canteiro(cx, cy, rx, ry, semente, flores=True, tons=FOLHA):
    """Moita feita de tufos, para as beiras e a frente da cena."""
    t = Tela(rx * 2 + 16, ry * 2 + 16)
    for n in range(max(5, rx // 3)):
        ang = sorte(semente, n, 71) * math.tau
        raio = math.sqrt(sorte(semente, n, 72)) * .7
        tufo(t, round(rx + 8 + math.cos(ang) * raio * rx), round(ry + 8 + math.sin(ang) * raio * ry),
             max(6, round(rx * .42)), max(4, round(ry * .45)), semente * 50 + n, tons)
    t.contorna("#122637")
    if flores:
        for n in range(rx // 2):
            x, y = 8 + int(sorte(semente, n, 73) * rx * 2), 8 + int(sorte(semente, n, 74) * ry * 1.5)
            if t.cheio(x, y) and t.cheio(x + 1, y + 1):
                t.r(x, y, 2, 1, ("#f28fa8", "#ffd0a0", "#e8657f")[n % 3])
                t.p(x, y + 1, "#a8415f")
    poe(t.im, None, cx, cy + ry + 8)


def palmeira(cx, pe, alto, semente, copa=25):
    """Palmeira de folhas arqueadas."""
    w = copa * 2 + 24
    t = Tela(w, alto + copa + 8)
    m, topo = w // 2, copa
    for y in range(topo, topo + alto):
        meia = 2 if y < topo + alto - 6 else 3
        for x in range(-meia, meia + 1):
            t.p(m + x, y, "#57414a" if y % 4 == 0 or x == meia else "#a07a62" if x == -meia else "#7f5d54")
    folhas = [math.radians(g) for g in (28, 152, 2, 178, -22, 202, -48, 228, -72, 252, -90)]
    for n, ang in enumerate(folhas):
        forca = copa * (.94 + sorte(semente, n, 81) * .2)
        for k in range(copa * 2):
            q = k / (copa * 2 - 1)
            x = m + math.cos(ang) * forca * q
            y = topo + math.sin(ang) * forca * q * .8 + forca * .5 * q ** 2.4
            pend = round(math.sin(math.pi * min(1, q * .85 + .12)) * copa * .27)
            for j in range(pend + 1):
                if j and (round(x) + (1 if math.cos(ang) > 0 else -1) * j) % 3 == 0:
                    continue  # vão entre os folíolos
                luzes = 4 if j == 0 and n > 3 else 3 if j < 2 else 2 if j < pend * .7 else 1
                t.p(round(x), round(y) + j, FOLHA[luzes])
    t.contorna("#122637")
    poe(t.im.crop((0, 0, w, topo + alto)), None, cx, pe)


def poste(cx, pe, k=1.0):
    """Poste de ferro com três lanternas, como na tela que a Delciane escolheu."""
    t, b = Tela(40, 84), Tela(40, 84)
    m = 20
    t.r(m - 1, 22, 3, 56, FERRO[1])
    t.r(m - 1, 22, 1, 56, FERRO[3])
    for y, w in ((76, 11), (74, 9), (68, 7), (64, 5), (40, 5), (24, 5)):
        t.r(m - w // 2, y, w, 2 if y > 60 else 1, FERRO[2])
        t.r(m - w // 2, y + (2 if y > 60 else 1), w, 1, FERRO[0])
    t.r(m - 3, 70, 7, 4, FERRO[1])
    t.r(m - 6, 78, 13, 3, FERRO[0])
    for lado in (-1, 1):
        for i in range(12):
            t.p(m + lado * i, 25 + round(math.sin(i / 11 * math.pi) * 3), FERRO[2])
            t.p(m + lado * i, 26 + round(math.sin(i / 11 * math.pi) * 3), FERRO[0])
    for x, y in ((m - 11, 13), (m + 11, 13), (m, 9)):
        t.r(x - 1, y - 4, 3, 2, FERRO[2])
        t.r(x - 3, y - 2, 7, 1, FERRO[3])
        t.r(x - 4, y - 1, 9, 1, FERRO[1])
        for j in range(10):
            meia = 3 if j < 5 else 2
            t.r(x - meia, y + j, meia * 2 + 1, 1, FERRO[1])
            b.r(x - meia + 1, y + j, meia * 2 - 1, 1, "#fff0c0" if 2 < j < 8 else "#ffd27c")
        t.r(x - 1, y + 10, 3, 2, FERRO[2])
    t.contorna(CONTORNO)
    poe(t.im, b.im, cx, pe, k)
    focos.append((cx, pe - round(68 * k), 46 * k, 40 * k, .95))
    focos.append((cx, pe, 74 * k, 30 * k, .75))


def casarao():
    """Casarão verde visto de quina, à direita, com a fachada fugindo para o fundo."""
    w, h = 132, 128
    t, b = Tela(w, h), Tela(w, h)
    t.r(0, 16, w, h - 16, VERDE_CASA[2])
    for y in range(40, h, 6):
        t.r(0, y, w, 1, VERDE_CASA[1])
        t.r(0, y + 1, w, 1, VERDE_CASA[3])
    t.r(0, 16, w, 14, VERDE_CASA[3])
    balaustrada(t, 0, 4, w, CREME, 12, 33)
    cornija(t, 0, 28, w, CREME, True)
    for cx in (18, 50, 82, 114):
        porta = cx in (50, 114)
        vao(t, b, cx, h - (76 if porta else 72), 18, 72 if porta else 50, "porta" if porta else "janela",
            "pleno", CREME, MADEIRA, True)
    for x in (0, 31, 63, 95, 125):
        pilastra(t, x, 37, 6, h - 45, CREME)
    t.r(0, h - 8, w, 8, CREME[1])
    t.r(0, h - 8, w, 1, CREME[3])

    # a fachada vai de x=424 (longe) a x=516 (perto)
    x0, x1, alto0, base0, alto1, base1 = 418, 502, 118, 208, 78, 280
    for im, destino in ((t.im, cena), (b.im, luz)):
        px, alvo = im.load(), destino.load()
        for x in range(x0, W):
            q = (x - x0) / (x1 - x0)
            alto, base = alto0 + (alto1 - alto0) * q, base0 + (base1 - base0) * q
            u = q * (base0 - alto0) / ((base1 - alto1) + q * ((base0 - alto0) - (base1 - alto1)))
            for y in range(round(alto), min(H, round(base))):
                c = px[min(w - 1, int(u * w)), min(h - 1, int((y - alto) / (base - alto) * h))]
                if c[3]:
                    alvo[x, y] = c
                    if destino is cena:
                        luz.putpixel((x, y), (0, 0, 0, 0))
    lapis = ImageDraw.Draw(cena)
    lapis.line((x0, alto0 + 4, x0, base0), fill=rgba(CONTORNO))
    focos.append((452, 236, 56, 40, .7))


# --- Montagem ----------------------------------------------------------------------
def monta():
    ceu()
    cidade_e_rio()
    for n in range(26):  # massa de árvores ao fundo, dos dois lados do Teatro
        lado = -1 if n % 2 else 1
        q = (n // 2) / 12
        x = EIXO + lado * round(96 + sorte(n, 91) * 140)
        desce = 28 if lado > 0 else 0  # deixa ver o rio à direita
        poe(arvore(n + 20).im, None, x, round(92 + q * 48) + desce, .5 + q * .12)
    calcada_teatro()
    for k in range(7):
        poe(arvore(k + 60).im, None, 336 + k * 23, 134 + k % 2 * 5, .56)
    p = teatro()
    poe(p.im, p.brilho, EIXO, 147, .5)
    focos.append((EIXO, 104, 118, 66, .5))
    focos.append((EIXO, 146, 90, 16, .55))
    calcamento()

    for lado in (-1, 1):
        for k, (dx, pe, esc) in enumerate(((112, 166, .62), (150, 172, .7), (196, 180, .78))):
            if lado > 0:
                pe, esc = pe + 8, esc * .82
            poe(arvore_grande(k + (3 if lado > 0 else 0)).im, None, EIXO + lado * dx, pe, esc)
        for k in range(5):
            y = 152 + k * 13
            canteiro(EIXO + lado * round(meia_largura(y) + 12 + k * 2), y, 11 + k, 6, 40 + k + lado * 9)
    for lado in (-1, 1):
        for k in range(3):
            canteiro(EIXO + lado * (60 + k * 15), 137, 9, 6, 60 + k + lado * 4)
        poste(EIXO + lado * 92, 160, .62)
        banco = banco_de_lado(lado > 0)
        poe(banco.im, None, EIXO + lado * 116, 186, .6)
        poste(EIXO + lado * 124, 192, .74)

    p = monumento()
    canteiro(EIXO - 38, 200, 22, 8, 80)
    canteiro(EIXO + 38, 200, 22, 8, 81)
    poe(p.im, p.brilho, EIXO, 214, .62)
    focos.append((EIXO, 186, 84, 40, .55))

    for lado in (-1, 1):  # segunda fileira de árvores, mais perto
        poe(arvore_grande(7 + lado).im, None, EIXO + lado * 206, 226 if lado < 0 else 206, .9 if lado < 0 else .7)
        palmeira(EIXO + lado * 164, 204, 52, 5 + lado, 27)
    palmeira(24, 232, 62, 3, 32)
    casarao()
    
    for lado in (-1, 1):
        poste(EIXO + lado * 152, 238, .9)
        canteiro(EIXO + lado * 132, 226, 14, 6, 85 + lado)
    for x, y, (fundo, frente) in ((26, 258, barraca_boa()), (68, 246, barraca_momo())):
        for q in (fundo, frente):
            poe(q.im, q.brilho, x, y, .75)
        focos.append((x, y - 26, 46, 36, .85))
    for x, y, rx, ry, n in ((112, 266, 38, 13, 91), (14, 272, 34, 10, 92), (366, 266, 40, 13, 93), (440, 276, 44, 12, 94)):
        canteiro(x, y, rx, ry, n)
    focos.append((EIXO, 256, 90, 34, .5))


def cidade_e_rio():
    rio()
    cidade()


def calcada_teatro():
    ImageDraw.Draw(cena).rectangle((0, 116, W, H), fill=rgba("#2a4a48"))


def ilumina():
    """Noite azulada mais a luz quente de cada foco, em degraus para não virar degradê."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    quente = np.zeros((H, W), np.float32)
    for cx, cy, rx, ry, forca in focos:
        d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
        quente = np.maximum(quente, forca * np.clip(1 - d, 0, 1)) + .18 * forca * np.clip(1 - d, 0, 1)
    trama = np.array([[0, 2], [3, 1]], np.float32)[y.astype(int) % 2, x.astype(int) % 2] / 4 - .375
    quente = np.clip(np.round(np.clip(quente, 0, 1) * 9 + trama * .8) / 9, 0, 1)[..., None]
    noite, lampada = np.array(NOITE, np.float32), np.array(LAMPADA, np.float32)
    cor = noite * (1 - quente) + lampada * quente
    dados = np.asarray(cena.convert("RGB")).astype(np.float32)
    pronta = Image.fromarray((dados * cor / 255).astype(np.uint8)).convert("RGBA")
    pronta.alpha_composite(luz)
    return pronta


def escurece(im):
    """Véu atrás dos textos: mais forte no alto e no meio, leve nas beiras."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    centro = np.clip(1.15 - ((x - EIXO) / 190) ** 2 - ((y - 88) / 96) ** 2, 0, 1)
    fator = (.88 - .42 * centro)[..., None]
    fator[17:37, 197:283] *= .72  # a cúpula clara atrás da primeira linha de texto
    fator = np.round(fator * 24) / 24
    return Image.fromarray((np.asarray(im.convert("RGB")) * fator).astype(np.uint8))


if __name__ == "__main__":
    monta()
    clara = ilumina()
    if len(sys.argv) > 1:
        clara.convert("RGB").save(sys.argv[1])
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    escurece(clara).quantize(192, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(SAIDA)
