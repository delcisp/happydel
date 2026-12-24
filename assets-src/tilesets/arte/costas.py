"""Rua Costa Azevedo: casas e bares de frente para o Largo, vistos por trás.

Da câmera aparece o telhado inteiro. O que marca a frente é o que passa da parede para a calçada, em cima:
platibanda, toldo, degraus e arandelas. A `beira` é objeto à parte, porque a Del passa por trás dela.
"""
import math

from PIL import Image

from base import CONTORNO, T, Peca, Tela, sorte
from casario import BARRO, LUZ
from predios import CREME, FOLHAS, PEDRA, agua, mistura, rampa, rampa_telha, sombra, vidro

SAI = 30  # px que a beira avança sobre a calçada
PONTA = 9  # linha em que o toldo acaba: mais para fora, ele taparia as mesas
DENTRO = 9  # px da platibanda que caem sobre o telhado
AZUL_CAIXA = ("#1d3560", "#2f5a94", "#4b86c0", "#86b9e0")


def numero(nome):
    return ord(nome[-1]) + (3 if "_do_" in nome else 0)


def portas(w, n):
    """Centros das portas, em px."""
    vaos = max(1, round(w / (56, 64, 48)[n % 3]))
    return [round((i + .5) * w / vaos) for i in range(vaos)]


# --- Telhado ---------------------------------------------------------------------------
def chamine(t, x, y):
    t.r(x + 3, y + 14, 12, 4, BARRO[0])
    t.r(x, y, 12, 16, BARRO[2])
    t.r(x, y, 2, 16, BARRO[3])
    t.r(x + 10, y, 2, 16, BARRO[1])
    for yy in range(y + 6, y + 16, 3):
        t.r(x, yy, 12, 1, BARRO[1])
    t.r(x - 1, y, 14, 4, PEDRA[3])
    t.r(x + 2, y + 1, 8, 2, CONTORNO)


def caixa_dagua(t, x, y):
    """Caixa d'água redonda sobre uma base de alvenaria."""
    t.r(x + 1, y + 22, 26, 6, PEDRA[1])
    t.r(x + 1, y + 22, 26, 1, PEDRA[3])
    for yy in range(26):
        m = round(12 * math.sqrt(max(0, 1 - ((min(yy, 5) - 5.5) / 6) ** 2))) if yy < 5 else 12 - (yy > 23)
        t.r(x + 14 - m, y + yy, 2 * m, 1, AZUL_CAIXA[1])
        t.r(x + 14 - m, y + yy, 3, 1, AZUL_CAIXA[2])
        t.r(x + 12 + m, y + yy, 2, 1, AZUL_CAIXA[0])
    for yy in range(8):
        m = round(11 * math.sqrt(1 - ((yy - 3.5) / 4.2) ** 2))
        t.r(x + 14 - m, y + yy, 2 * m, 1, AZUL_CAIXA[3 if yy < 3 else 2])
    t.r(x + 2, y + 14, 23, 1, AZUL_CAIXA[0])


def claraboia(t, b, x, y, mold):
    t.r(x + 2, y + 18, 34, 3, BARRO[0])
    t.r(x, y, 34, 19, mold[0])
    t.r(x + 1, y, 32, 17, mold[3])
    t.r(x + 1, y, 32, 1, mold[4])
    vidro(t, b, x + 3, y + 3, 28, 12, True, 4)


def empena(w, h, tons):
    """Cumeeira perpendicular à rua."""
    return agua(h, w, tons, 0, w // 2).rotate(90, expand=True)


def casa(nome, largura, profundidade, cor, moldura, cor_telhado):
    """Telhado do lote, até a borda de baixo do mapa."""
    n, w, h = numero(nome), largura * T, profundidade * T
    c, mold, tons = rampa(cor), rampa(moldura), rampa_telha(cor_telhado, n)
    im = Image.new("RGBA", (w, h))
    corpos = max(1, round(w / 130))
    for k in range(corpos):
        xa, xb = w * k // corpos, w * (k + 1) // corpos
        m = n + k
        if m % 3 == 0 and xb - xa <= h:
            teto = empena(xb - xa, h, tons)
        else:
            teto = agua(xb - xa, h, tons, (0, 0, min((xb - xa) // 2 - 6, 44))[m % 3], round(h * (.44 + .1 * sorte(m, 2))))
        im.paste(teto, (xa, 0))
    t, b = Tela(w, h), Tela(w, h)
    for k in range(corpos + 1):  # platibanda entre um telhado e outro
        x = min(w - 5, max(0, w * k // corpos - 3 * (0 < k < corpos)))
        t.r(x, 0, 5, h, c[3])
        t.r(x, 0, 1, h, mold[4])
        t.r(x + 4, 0, 1, h, c[0])
        if x + 5 < w:
            sombra(t, x + 5, 0, 4, h, 80)
    sombra(t, 5, 0, w - 10, DENTRO + 5, 100)
    extra = n % 4
    x = w // corpos // 2
    if extra == 0:
        chamine(t, w - 30, h - 62)
    elif extra == 1:
        caixa_dagua(t, w - 44, h - 50)
    elif extra == 2:
        claraboia(t, b, x - 17, h - 44, mold)
    if w > 190:
        claraboia(t, b, w - x - 17, h - 40, mold)
    im.alpha_composite(t.im)
    centros = portas(w, n)
    y = -profundidade - .5
    focos = [(cx / T, y, 2.5, 2) for cx in centros]
    return Peca(im, (0, h), b.im, focos=focos)


# --- Beira: o que avança sobre a calçada --------------------------------------------------
def arandela(t, b, x, y):
    """Braço de ferro com luminária na ponta."""
    t.r(x, y + 4, 2, 10, CONTORNO)
    t.r(x - 2, y - 3, 6, 8, CONTORNO)
    b.r(x - 1, y - 2, 4, 6, LUZ[2])
    b.r(x, y - 1, 2, 3, LUZ[3])


def degraus(t, b, cx, mold):
    """Dois degraus e a luz da porta, que está do outro lado da parede."""
    y = SAI
    for larg, sai in ((30, 15), (24, 11)):
        t.r(cx - larg // 2, y - sai, larg, sai, mold[3])
        t.r(cx - larg // 2, y - sai, larg, 1, mold[4])
        t.r(cx - larg // 2, y - sai, 1, sai, mold[4])
        t.r(cx + larg // 2 - 1, y - sai, 1, sai, mold[1])
    b.r(cx - 9, y - 9, 18, 9, LUZ[0])
    b.r(cx - 8, y - 6, 16, 6, LUZ[1])


def altura_platibanda(x, w, n, eixo):
    """Quanto a platibanda sobe na coluna x: reta, com arco, com empena ou em degraus."""
    q = abs(x + .5 - eixo)
    m = min(w // 2 - 6, 30 + n % 3 * 6)
    if q > m:
        return 3
    forma = n % 4
    if forma == 0:
        return 3 + round(11 * math.sqrt(1 - (q / m) ** 2))
    if forma == 1:
        return 3 + round(12 * (1 - q / m))
    if forma == 2:
        return 12 if q < m * .45 else 7
    return 3


def platibanda(t, w, n, c, mold):
    eixo = w // 2
    for x in range(w):
        sobe = altura_platibanda(x, w, n, eixo)
        y, alto = SAI - sobe, sobe + DENTRO
        t.r(x, y, 1, alto, c[2])
        t.p(x, y - 1, mold[1])
        t.r(x, y, 1, 2, mold[4])
        t.p(x, y + 2, mold[3])
        t.p(x, y + 3, c[0])
        t.r(x, SAI + DENTRO - 2, 1, 2, c[1])
    passo = max(24, w // max(2, round(w / 40)))
    for x in [*range(0, w - 8, passo), w - 7]:  # pilaretes
        if altura_platibanda(x + 3, w, n, eixo) > 3:
            continue
        t.r(x, SAI - 7, 7, DENTRO + 7, mold[3])
        t.r(x, SAI - 7, 7, 2, mold[4])
        t.r(x + 6, SAI - 5, 1, DENTRO + 5, mold[1])
        t.r(x, SAI - 8, 7, 1, mold[1])


def toldo(t, b, w, folhas):
    """Toldo listrado que desce para a calçada; a luz do salão escapa pela ponta."""
    b.r(6, PONTA - 1, w - 12, 2, LUZ[0])
    for x in range(3, w - 3):
        faixa = (x - 3) // 8 % 2
        tom = folhas if faixa else CREME
        recorte = (x - 3) % 8 in (0, 7)
        for y in range(PONTA + recorte, SAI):
            t.p(x, y, tom[2] if y < PONTA + 4 else tom[3] if y < 22 else tom[4])
        t.p(x, PONTA + 4, mistura(tom[1], tom[2], .5))
    sombra(t, 3, SAI - 7, w - 6, 5, 70)


def beira(nome, largura, cor, moldura):
    """Frente do prédio que aparece por cima da calçada. O pé é a linha da parede."""
    n, w = numero(nome), largura * T
    c, mold, folhas = rampa(cor), rampa(moldura), FOLHAS[n % 5]
    t, b = Tela(w, SAI + DENTRO), Tela(w, SAI + DENTRO)
    if nome.startswith("bar_"):
        toldo(t, b, w, folhas)
        n = 3  # platibanda reta: o toldo já marca a frente
    else:
        for cx in portas(w, n):
            degraus(t, b, cx, mold)
            arandela(t, b, cx + 19, SAI - 20)
    platibanda(t, w, n, c, mold)
    topo = Tela(w, SAI + DENTRO)
    platibanda(topo, w, n, c, mold)
    b.im.paste((0, 0, 0, 0), (0, 0), topo.im.getchannel("A"))
    return Peca(t.im, (0, SAI), b.im)
