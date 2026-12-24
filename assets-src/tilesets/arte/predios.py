"""Prédios do Largo: casarões, Tambaqui de Boa, Teatro Amazonas e Paróquia de São Sebastião."""
import colorsys
import math
from functools import lru_cache

from PIL import Image, ImageDraw

import largo_dados as d
from base import CONTORNO, T, Peca, Tela, ladrilha, rgba, sorte
from casario import BARRO, LUZ, MADEIRA, escurece, telha

ROSA = ("#7a3850", "#a04e62", "#c86c78", "#de8a8c", "#f2b0a6")
CREME = ("#8c6c72", "#b8998e", "#dec6aa", "#f2e2c4", "#fff8e4")
PEDRA = ("#4c4f66", "#6e7186", "#9396a4", "#b2b3ba", "#d8d5d0")
BRANCO = ("#7f82a0", "#adb0c4", "#d9d8dc", "#ece9e4", "#fffaf0")
AZUL = ("#1f2a5c", "#2b438c", "#3a62b8", "#5a8bd6", "#9cc6ee")
VERDE = ("#14403f", "#1d614f", "#2c855b", "#50a866", "#93cf82")
OURO = ("#8a4f2e", "#bd7d2e", "#e3a93a", "#f6cd57", "#ffeb9a")
VIDRO = ("#232a48", "#33406a", "#566a98")
FOLHAS = (VERDE, MADEIRA + ("#a87058",), AZUL, ("#4a2436", "#6e3040", "#94444a", "#b05e58", "#cc8270"),
          ("#24464e", "#33666a", "#4a8a88", "#70aaa0", "#a4d0bc"))


def mistura(a, b, k):
    return "#%02x%02x%02x" % tuple(round(p + (q - p) * k) for p, q in zip(rgba(a)[:3], rgba(b)[:3]))


def rampa(cor):
    """Cinco tons a partir da cor da planta, que já é noturna e por isso é clareada antes."""
    h, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in rgba(cor)[:3]))
    meio = "#%02x%02x%02x" % tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h, min(1, s * 1.25), 1 - (1 - v) * .58))
    return (mistura(meio, "#33204a", .58), mistura(meio, "#4a2c55", .3), meio,
            mistura(meio, "#ffeec8", .28), mistura(meio, "#fff6e0", .62))


def sombra(t, x, y, w, h, a=70):
    t.im.alpha_composite(Image.new("RGBA", (w, h), rgba("#2a1a45", a)), (x, y))


# --- Telhados --------------------------------------------------------------------
@lru_cache
def telhas(tons):
    troca = {rgba(a): rgba(b) for a, b in zip(BARRO, tons)}
    tiles = {}
    for i in range(4):
        for j in range(4):
            tiles[i, j] = im = telha(i, j)
            im.putdata([troca[p] for p in im.getdata()])
    return tiles


def cumeeira(t, x0, y0, x1, y1, tons):
    """Fileira de telhas de arremate, em pé ou deitada conforme a inclinação."""
    n = max(abs(x1 - x0), abs(y1 - y0))
    deitada = abs(x1 - x0) > abs(y1 - y0)
    for i in range(n + 1):
        x, y = x0 + round((x1 - x0) * i / n), y0 + round((y1 - y0) * i / n)
        for k, c in enumerate((tons[0], tons[3], tons[4], tons[3], tons[0]), -2):
            t.p(*((x, y + k) if deitada else (x + k, y)), tons[1] if i % 7 == 0 else c)


def agua(w, h, tons, recuo, cume):
    """Um telhado: águas de frente, fundo e lados. Recuo 0 dá duas águas."""
    tiles = telhas(tons)
    im = ladrilha(tiles, w, h, lambda i, j: (i % 4, j % 4))
    im.paste(escurece(im.crop((0, 0, w, cume)).transpose(Image.Transpose.FLIP_TOP_BOTTOM), .72), (0, 0))
    t = Tela(w, h)
    if recuo:
        lado = ladrilha(tiles, h, w, lambda i, j: (i % 4, j % 4)).rotate(90, expand=True)
        for f, espelha in ((.88, True), (.76, False)):
            m = Image.new("L", (w, h))
            x = 0 if espelha else w - 1
            ImageDraw.Draw(m).polygon([(x, 0), (abs(x - recuo), cume), (x, h)], fill=255)
            im.paste(escurece(lado.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if espelha else lado, f), (0, 0), m)
        for x in (0, w - 1):
            cumeeira(t, x, 0, abs(x - recuo), cume, tons)
            cumeeira(t, x, h - 1, abs(x - recuo), cume, tons)
    cumeeira(t, recuo, cume, w - 1 - recuo, cume, tons)
    im.alpha_composite(t.im)
    return im


def telhado(w, h, tons, n, corpos=1):
    """Lote fundo vira vários telhados em sequência, com calha entre eles."""
    im = Image.new("RGBA", (w, h))
    for k in range(corpos):
        y0, y1 = h * k // corpos, h * (k + 1) // corpos
        alto = y1 - y0
        recuo = min(w // 2 - 8, alto // 2, (0, 40, 64)[(n + k) % 3])
        im.paste(agua(w, alto, tons, recuo, round(alto * (.3 + .08 * sorte(n, k)))), (0, y0))
        if k:
            t = Tela(w, 6, tons[0])
            t.r(0, 1, w, 2, PEDRA[1])
            im.paste(t.im, (0, y0 - 3))
    return im


# --- Vãos --------------------------------------------------------------------------
def curva(i, w, arco):
    """Quanto a verga desce na coluna i."""
    q = abs(i + .5 - w / 2) / (w / 2)
    return 0 if arco == "reta" else round(q * q * w * .17) if arco == "abatido" else round(w / 2 * (1 - math.sqrt(1 - q * q)))


def vidro(t, b, x, y, w, h, aceso, colunas=2, alto=7):
    """Caixilho com vidraças: quentes por dentro ou refletindo a noite."""
    linhas = max(1, round(h / alto))
    for i in range(colunas):
        for j in range(linhas):
            xa, xb = x + (w + 1) * i // colunas, x + (w + 1) * (i + 1) // colunas - 1
            ya, yb = y + (h + 1) * j // linhas, y + (h + 1) * (j + 1) // linhas - 1
            if aceso:
                b.r(xa, ya, xb - xa, yb - ya, LUZ[1])
                if j == 0:
                    b.r(xa, ya, xb - xa, 2, LUZ[0])
                else:
                    b.r(xa + 1, ya + 1, xb - xa - 1, yb - ya - 2, LUZ[2])
            else:
                t.r(xa, ya, xb - xa, yb - ya, VIDRO[1])
                t.r(xa, ya, xb - xa, 1, VIDRO[0])
                t.p(xa + 1, yb - 2, VIDRO[2])
                t.p(xa + 2, yb - 3, VIDRO[2])


def veneziana(t, x, y, w, h, c):
    t.r(x, y, w, h, c[2])
    t.r(x, y, 1, h, c[3])
    t.r(x + w - 1, y, 1, h, c[1])
    for yy in range(y + 2, y + h - 2, 3):
        if abs(yy - y - h // 2) > 1:
            t.r(x + 2, yy, w - 3, 1, c[0])
            t.r(x + 2, yy + 1, w - 3, 1, c[3])


def encaixa(t, b, v, l, x, y, arco):
    """Recorta o miolo do vão no arco e põe no lugar, com a luz dele."""
    for i in range(v.w):
        for yy in range(curva(i, v.w, arco)):
            v.px[i, yy] = l.px[i, yy] = (0, 0, 0, 0)
    t.im.alpha_composite(v.im, (x, y))
    b.im.alpha_composite(l.im, (x, y))


def vao(t, b, cx, y, w, h, tipo, arco, mold, folha, aceso):
    """Porta, janela aberta (folhas para fora) ou janela fechada, com cercadura e sobreverga."""
    x, m = cx - w // 2, 3
    for i in range(w + 2 * m):
        yy = y - m + curva(i, w + 2 * m, arco)
        t.r(x - m + i, yy, 1, y + h - yy, mold[4] if i == 0 else mold[1] if i == w + 2 * m - 1 else mold[3])
        t.p(x - m + i, yy, mold[4])
    sombra(t, x + w + m, y + w // 3, 2, h - w // 3)
    if arco == "reta":
        t.r(x - m - 2, y - m - 2, w + 2 * m + 4, 2, mold[4])
        t.r(x - m - 1, y - m, w + 2 * m + 2, 1, mold[1])
    else:
        t.r(cx - 2, y - m - 1, 4, 6, mold[4])
        t.r(cx + 1, y - m, 1, 5, mold[1])
    v, l = Tela(w, h, folha[0]), Tela(w, h)
    band = w // 2 if arco == "pleno" else 9
    if tipo == "porta":
        vidro(v, l, 2, 2, w - 4, band - 2, aceso, 3, 20)
        v.r(0, band + 1, w, 2, folha[3])
        meia = w // 2 - 1
        for k, xf in enumerate((1, w // 2)):
            yf = band + 3
            v.r(xf, yf, meia, h - yf, folha[2])
            v.r(xf, yf, 1, h - yf, folha[3])
            v.r(xf + meia - 1, yf, 1, h - yf, folha[1])
            corte = yf + (h - yf) // 2
            for a, z in ((yf + 2, corte), (corte + 2, h - 3)):
                v.r(xf + 2, a, meia - 4, z - a, folha[1])
                v.r(xf + 3, a + 1, meia - 5, z - a - 1, folha[3])
                v.r(xf + 3, a + 1, meia - 6, z - a - 2, folha[2])
        v.p(w // 2 - 2, h - 16, LUZ[2])
        v.p(w // 2 + 2, h - 16, LUZ[2])
    elif tipo == "fechada":
        veneziana(v, 1, 1, w // 2 - 1, h - 2, folha)
        veneziana(v, w // 2, 1, w // 2 - 1, h - 2, folha)
    else:
        v.r(0, 0, w, h, folha[1])
        vidro(v, l, 2, 2, w - 4, h - 4, aceso)
        for xf in (x - m - 6, x + w + m):
            topo = y + (w // 4 if arco == "pleno" else 1)
            veneziana(t, xf, topo, 6, y + h - topo, folha)
            sombra(t, xf, y + h, 6, 2)
    encaixa(t, b, v, l, x, y, arco)
    if tipo == "porta":
        t.r(x - m, y + h - 2, w + 2 * m, 2, mold[4])
        for xx in (x - m, x + w):
            t.r(xx, y + h - 8, m, 6, mold[2])
    else:
        t.r(x - m - 2, y + h, w + 2 * m + 4, 2, mold[4])
        t.r(x - m - 1, y + h + 2, w + 2 * m + 2, 2, mold[1])


# --- Partes de fachada -------------------------------------------------------------
def cornija(t, x, y, w, c, dentes=False):
    for k, i in enumerate((4, 3, 2, 1)):
        t.r(x, y + k, w, 1, c[i])
    if dentes:
        t.r(x, y + 4, w, 3, c[1])
        for xx in range(x + 1, x + w - 2, 6):
            t.r(xx, y + 4, 3, 3, c[3])


def balaustrada(t, x, y, w, c, h=12, pilar=0):
    t.r(x, y, w, h, c[0])
    for xx in range(x + 1, x + w - 2, 5):
        t.r(xx, y + 2, 3, h - 3, c[2])
        t.r(xx, y + 2, 1, h - 3, c[4])
        t.p(xx + 1, y + 3, c[1])
        t.p(xx, y + h // 2 + 2, c[3])
    t.r(x, y, w, 2, c[4])
    t.r(x, y + 2, w, 1, c[1])
    t.r(x, y + h - 2, w, 2, c[3])
    if pilar:
        for i in range(w // pilar + 1):
            xx = min(x + w - 6, x + i * pilar)
            t.r(xx, y - 1, 6, h + 1, c[3])
            t.r(xx + 5, y, 1, h, c[1])
            t.r(xx, y - 1, 6, 2, c[4])


def pilastra(t, x, y, w, h, c):
    t.r(x, y, w, h, c[3])
    t.r(x, y, 1, h, c[4])
    t.r(x + w - 1, y, 1, h, c[1])
    sombra(t, x + w, y, 1, h, 50)
    for yy, larg in ((y, 1), (y + h - 5, 1)):
        t.r(x - larg, yy, w + 2 * larg, 4, c[4])
        t.r(x - larg, yy + 4, w + 2 * larg, 1, c[1])


def coluna(t, x, y, w, h, c):
    """Coluna redonda, com capitel e base."""
    sombra(t, x + w, y + 3, 3, h - 3, 60)
    for i in range(w):
        t.r(x + i, y, 1, h, c[3 if i == 0 else 4 if i < w * .4 else 3 if i < w * .65 else 2 if i < w - 1 else 1])
    t.r(x - 2, y, w + 4, 2, c[4])
    t.r(x - 1, y + 2, w + 2, 3, c[3])
    t.r(x - 1, y + 4, w + 2, 1, c[1])
    t.p(x - 2, y + 3, c[2])
    t.p(x + w + 1, y + 3, c[2])
    t.r(x - 1, y + h - 4, w + 2, 2, c[4])
    t.r(x - 2, y + h - 2, w + 4, 2, c[2])


def parede(t, x, y, w, h, c, n, tipo="liso"):
    t.r(x, y, w, h, c[2])
    if tipo == "frisos":
        for yy in range(y + 6, y + h, 7):
            t.r(x, yy, w, 1, c[1])
            t.r(x, yy + 1, w, 1, c[3])
        return
    if tipo == "azulejo":
        escuro, claro = mistura(c[2], c[1], .55), mistura(c[2], c[3], .8)
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                k = abs(xx % 8 - 4) + abs(yy % 8 - 4)
                if k in (0, 4, 8):
                    t.p(xx, yy, escuro if k == 4 else claro)
        return
    suja, clara = mistura(c[2], c[1], .5), mistura(c[2], c[3], .7)
    for i in range(w * h // 240):
        t.r(x + int(sorte(i, n, 1) * (w - 5)), y + int(sorte(i, n, 2) * h), 2 + int(sorte(i, n, 3) * 4), 1,
            clara if i % 3 else suja)


def sacada(t, x, y, w, c):
    """Laje com guarda-corpo de ferro."""
    t.r(x, y - 11, w, 1, "#2a2a44")
    t.r(x, y - 3, w, 1, "#2a2a44")
    for xx in range(x, x + w, 3):
        t.r(xx, y - 11, 1, 11, "#2a2a44")
        if (xx - x) % 6 == 3:
            t.p(xx - 1, y - 7, "#565a7c")
            t.p(xx + 1, y - 7, "#565a7c")
    t.r(x - 1, y, w + 2, 2, c[4])
    t.r(x, y + 2, w, 2, c[1])
    sombra(t, x + 1, y + 4, w, 3)


# --- Casarões ------------------------------------------------------------------------
def fachada(w, h, n, c, mold, folha, tons):
    """Fachada variada pelo número da casa. Sobram 14 px no alto para o frontão."""
    A = 14
    t, b = Tela(w, h + A), Tela(w, h + A)
    topo = ("almofadas", "beiral", "balaustrada", "frontao")[n % 4]
    arcos = ("abatido", "reta", "pleno")
    arco = arcos[n % 3]
    dois = h >= 112
    parede(t, 0, A, w, h, c, n, ("liso", "liso", "frisos", "barrado", "azulejo")[n % 5])
    capa = 4 if topo == "beiral" else 12 if h < 80 or dois else 17
    vaos = round(w / (42, 52, 46, 58, 40)[n % 5])
    larg = (20, 22, 24, 26, 18)[n % 5]
    centros = [round((i + .5) * (w - 12) / vaos) + 6 for i in range(vaos)]

    if topo == "beiral":
        t.r(0, A, w, 4, mold[1])
        cornija(t, 0, A + 3, w, mold)
        sombra(t, 0, A + 7, w, 4, 80)
    else:
        t.r(0, A, w, capa, c[3])
        t.r(0, A + capa - 1, w, 1, c[1])
        if topo == "balaustrada":
            balaustrada(t, 0, A, w, mold, capa - 3, w // vaos)
        else:
            t.r(0, A, w, 2, mold[4])
            t.r(0, A + 2, w, 1, mold[1])
            livre = 50 + n % 3 * 8 if topo == "frontao" else 0
            for cx in centros:
                if abs(cx - w // 2) < livre:
                    continue
                t.r(cx - 14, A + 5, 28, capa - 9, c[1])
                t.r(cx - 13, A + 6, 27, capa - 10, mold[2] if n % 2 else c[2])
        if topo == "frontao":  # empena curva ou reta no eixo
            meio, m = w // 2, 34 + n % 3 * 8
            for i in range(-m, m):
                q = abs(i) / m
                alto = round((A - 1) * (math.sqrt(1 - q * q) if n % 8 < 4 else 1 - q))
                t.r(meio + i, A - alto, 1, alto + capa - 3, c[3])
                t.r(meio + i, A - alto, 1, 2, mold[4])
                t.r(meio + i, A - alto + 2, 1, 1, mold[1])
            t.desenho(meio - 5, A - 3, (".#####.....", "#+++++#....", "#+++++#....", ".#####.....") if n % 8 < 4 else
                      ("..###......", ".#+++#.....", "#+++++#....", ".#####....."), {"#": mold[4], "+": folha[2]})
        dentes = h >= 80 and n % 3 != 0
        cornija(t, 0, A + capa, w, mold, dentes)
        sombra(t, 0, A + capa + (7 if dentes else 4), w, 3, 60)

    y0, chao = A + capa + 7, A + h
    andar = A + h - 52 if dois else y0
    t.r(0, chao - 7, w, 7, mistura(c[1], mold[0], .4))  # soco
    t.r(0, chao - 7, w, 1, c[3])
    t.r(0, chao - 1, w, 1, c[0])
    if n % 5 == 3:  # barrado de outra cor
        t.r(0, chao - 24, w, 17, mistura(c[1], c[2], .3))
        t.r(0, chao - 25, w, 1, c[3])
    # cunhais ou pilastras
    if n % 3 != 1:
        for i in range(vaos + 1):
            if i in (0, vaos) or n % 3 == 0:
                x = min(max(round(i * (w - 12) / vaos) + 3, 1), w - 7)
                pilastra(t, x, y0, 5, chao - y0, mold)
    else:
        for k, y in enumerate(range(y0, chao - 8, 7)):
            for x in (0, w - 8 + k % 2 * 2):
                t.r(x, y, 8 - k % 2 * 2, 6, mold[3])
                t.r(x, y + 5, 8 - k % 2 * 2, 1, mold[1])
    if dois:
        cornija(t, 0, andar - 6, w, mold)
        for i, cx in enumerate(centros):
            aceso = sorte(n, i, 7) < .5
            tipo = "janela" if aceso or i % 2 else "fechada"
            vao(t, b, cx, y0 + 4, 16, andar - y0 - 15, tipo, arcos[(n + 1) % 3], mold, folha, aceso)
        if n % 2:
            cx = centros[len(centros) // 2]
            sacada(t, cx - 20, andar - 8, 40, mold)
    alto = min(64 if h == 96 else (54, 50, 56)[n % 3], chao - andar - (4 if dois else 5))
    entrada = n % vaos
    for i, cx in enumerate(centros):
        aceso = sorte(n, i, 11) < .55
        if i == entrada or (i + n) % 2 == 0:
            vao(t, b, cx, chao - alto, larg, alto, "porta", arco, mold, folha, aceso)
        else:
            vao(t, b, cx, chao - alto, 16, alto - 17, "janela" if aceso else "fechada", arco, mold, folha, aceso)
    if topo == "beiral":
        for x in range(0, w, 8):
            t.r(x, A - 1, 6, 4, tons[3])
            t.r(x + 1, A, 4, 2, tons[1])
            t.r(x + 6, A - 1, 2, 3, tons[0])
    return t.im, b.im


def rampa_telha(cor, n):
    """Telha de barro tingida pela cor da planta."""
    base = rampa(cor)
    return tuple(mistura(b, c, .28 + .22 * sorte(n, 5)) for b, c in zip(BARRO, (base[0], base[1], base[2], base[3], base[3])))


def casarao(nome, largura, profundidade, altura, cor, moldura, cor_telhado):
    n = ord(nome[-1]) + (3 if "_do_" in nome else 0)
    w, h, a = largura * T, profundidade * T, altura * T
    c, mold, tons = rampa(cor), rampa(moldura), rampa_telha(cor_telhado, n)
    im, brilho = Image.new("RGBA", (w, h)), Image.new("RGBA", (w, h))
    im.paste(telhado(w, h - a, tons, n, max(1, round((h - a) / 170))), (0, 0))
    t = Tela(w, h)
    if n % 4 != 1 or not altura:  # platibanda dos lados, vista de cima
        for x0, claro in ((0, c[3]), (w - 5, c[2])):
            t.r(x0, 0, 5, h - a, claro)
            t.r(x0 + (4 if x0 == 0 else 0), 0, 1, h - a, c[1])
    if not altura:  # a frente dá para cima: capa da platibanda e a face de trás dela
        t.r(0, 0, w, 6, mold[3])
        t.r(0, 0, w, 2, mold[4])
        t.r(0, 6, w, 9, c[2])
        t.r(0, 6, w, 1, mold[1])
        for x in range(0, w, 32):
            t.r(x, 0, 6, 15, mold[3])
            t.r(x + 5, 1, 1, 14, mold[1])
        t.r(0, 14, w, 1, c[1])
        t.r(0, 15, w, 3, tons[0])
    if h - a > 96 and n % 3 == 0:  # claraboia
        x, y = w // 2 - 14 + n % 5 * 9, round((h - a) * .82) - 14
        t.r(x, y, 28, 18, tons[0])
        t.r(x + 1, y, 26, 16, mold[3])
        luz = Tela(w, h)
        vidro(t, luz, x + 3, y + 2, 22, 12, n % 2 == 0, 4)
        brilho.alpha_composite(luz.im)
    im.alpha_composite(t.im)
    if altura:
        corpo, luz = fachada(w, a, n, c, mold, FOLHAS[n % 5], tons)
        im.alpha_composite(corpo, (0, h - a - 14))
        brilho.alpha_composite(luz, (0, h - a - 14))
    linhas = ImageDraw.Draw(im)
    for x in (0, w - 1):
        linhas.line((x, 0, x, h), fill=rgba("#2f2035"))
    return Peca(im, (0, h), brilho, faixa=(w, 6 - h, 7, h - 6))


def salao(t, b, x, y, folhas):
    """Vão largo de bar aberto, com folhas recolhidas e salão aceso. Ocupa 40 x 54 px."""
    t.r(x - 3, y - 3, 40, 54, folhas[3])
    t.r(x - 3, y - 3, 1, 54, folhas[4])
    t.r(x + 36, y - 3, 1, 54, folhas[1])
    t.r(x - 4, y - 5, 42, 2, folhas[4])
    t.r(x, y, 34, 51, MADEIRA[0])
    veneziana(t, x, y, 7, 49, folhas)
    veneziana(t, x + 27, y, 7, 49, folhas)
    b.r(x + 8, y + 1, 18, 34, LUZ[0])
    b.r(x + 8, y + 5, 18, 24, LUZ[1])
    b.r(x + 10, y + 9, 14, 14, LUZ[2])
    b.r(x + 16, y + 1, 1, 5, MADEIRA[0])  # pendente
    b.r(x + 13, y + 6, 7, 2, MADEIRA[1])
    b.r(x + 14, y + 8, 5, 2, LUZ[3])
    b.r(x + 8, y + 35, 18, 14, "#a85a38")  # piso e mesa
    b.r(x + 8, y + 35, 18, 1, "#7a3f36")
    b.r(x + 10, y + 31, 14, 3, "#d98a4a")
    b.r(x + 10, y + 34, 14, 1, MADEIRA[1])
    b.r(x + 12, y + 35, 2, 8, MADEIRA[1])
    b.r(x + 20, y + 35, 2, 8, MADEIRA[1])
    t.r(x - 3, y + 49, 40, 2, BRANCO[4])


def bar(nome, largura, profundidade, altura, cor, moldura, cor_telhado):
    """Casa térrea com vãos abertos e toldo listrado. Sem letreiro."""
    n = ord(nome[-1])
    w, h, a = largura * T, profundidade * T, altura * T
    c, mold, folhas = rampa(cor), rampa(moldura), FOLHAS[n % 5]
    im, brilho = Image.new("RGBA", (w, h)), Image.new("RGBA", (w, h))
    im.paste(telhado(w, h - a, rampa_telha(cor_telhado, n), n), (0, 0))
    t, b = Tela(w, a), Tela(w, a)
    parede(t, 0, 0, w, a, c, n)
    cornija(t, 0, 0, w, mold, True)
    vaos = w // 46
    for i in range(vaos):
        salao(t, b, round((i + .5) * w / vaos) - 17, 29, folhas)
    for x in range(2, w - 2):  # toldo
        tom = folhas if (x - 2) // 8 % 2 else CREME
        t.r(x, 11, 1, 9, tom[3])
        t.r(x, 20, 1, 4 if (x - 2) % 8 in (0, 7) else 5, tom[2])
        t.p(x, 11, tom[4])
    sombra(t, 2, 25, w - 4, 4, 80)
    im.paste(t.im, (0, h - a))
    brilho.paste(b.im, (0, h - a))
    linhas = ImageDraw.Draw(im)
    for x in (0, w - 1):
        linhas.line((x, 0, x, h), fill=rgba("#2f2035"))
    return Peca(im, (0, h), brilho, faixa=(w, 6 - h, 7, h - 6))


def tambaqui():
    """Casa branca e azul com varanda corrida no andar de cima. O letreiro é pendência."""
    x0, gy0, x1, gy1 = d.PREDIOS["tambaqui_de_boa"][0]
    w, h, a = (x1 - x0) * T, (gy1 - gy0) * T, 128
    im, brilho = Image.new("RGBA", (w, h)), Image.new("RGBA", (w, h))
    im.paste(agua(w, h - a + 8, BARRO, 40, 26), (0, 0))
    t, b = Tela(w, a), Tela(w, a)
    parede(t, 0, 0, w, a, BRANCO, 3)
    for x in range(0, w, 8):  # beiral
        t.r(x, 0, 6, 5, BARRO[3])
        t.r(x + 1, 1, 4, 3, BARRO[1])
        t.r(x + 6, 0, 2, 4, BARRO[0])
    cornija(t, 0, 5, w, AZUL)
    sombra(t, 0, 9, w, 7, 90)
    vaos = [round((i + .5) * w / 5) for i in range(5)]
    # andar de cima: portas-janelas azuis no fundo da varanda
    for i, cx in enumerate(vaos):
        vao(t, b, cx, 20, 20, 40, "janela", "abatido", AZUL, AZUL, i != 3)
    for i in range(6):  # colunas finas de madeira
        x = min(max(i * w // 5 - 2, 1), w - 6)
        t.r(x, 9, 5, 52, BRANCO[4])
        t.r(x + 3, 9, 2, 52, BRANCO[1])
        t.r(x - 2, 11, 9, 2, AZUL[2])
    t.r(0, 45, w, 2, AZUL[3])
    for x in range(2, w, 6):  # guarda-corpo azul
        t.r(x, 47, 2, 12, AZUL[2])
        t.p(x + 2, 52, AZUL[3])
    t.r(0, 58, w, 1, AZUL[1])
    b.im.paste((0, 0, 0, 0), (0, 45, w, 61))
    cornija(t, 0, 59, w, BRANCO)
    t.r(0, 63, w, 4, AZUL[2])
    t.r(0, 66, w, 1, AZUL[1])
    sombra(t, 0, 67, w, 5, 90)
    # térreo aberto: vãos largos com folhas azuis recolhidas e salão aceso
    for i, cx in enumerate(vaos):
        x, y = cx - 17, 77
        salao(t, b, x, y, AZUL)
    for i in range(6):  # arandelas entre os vãos
        x = min(max(i * w // 5, 5), w - 5)
        t.r(x - 2, 82, 4, 2, CONTORNO)
        b.r(x - 2, 84, 4, 5, LUZ[2])
        b.r(x - 1, 85, 2, 3, LUZ[3])
    for x in range(0, w):  # soco azul só nas paredes
        for y in range(119, 126):
            if t.px[x, y] in (rgba(BRANCO[1]), rgba(BRANCO[2]), rgba(BRANCO[3])) or t.px[x, y][2] > 180 and t.px[x, y][0] > 150:
                t.p(x, y, AZUL[3] if y == 119 else AZUL[2])
    im.paste(t.im, (0, h - a))
    brilho.paste(b.im, (0, h - a))
    linhas = ImageDraw.Draw(im)
    for x in (0, w - 1):
        linhas.line((x, 0, x, h), fill=rgba("#2f2035"))
    return Peca(im, (0, h), brilho, faixa=(w, 6 - h, 7, h - 6))


# --- Teatro Amazonas -------------------------------------------------------------------
def desenho_da_cupula(lin, u):
    """Cor da escama na fileira `lin`; `u` é a distância, em escamas, ao eixo do losango."""
    if lin < 2 or lin in (3, 15, 21) or lin > 23:
        return OURO
    if lin in (2, 16):
        return AZUL
    if lin < 15:
        if 4.5 - u + (15 - lin) * .8 < 2.6:  # pontas entre os losangos
            return OURO
        k = u + abs(lin - 9) * .8
        return OURO if k < 1.4 else AZUL if k < 2.9 else OURO if k < 4 else VERDE
    if lin < 21:
        k = lin - 17 - (4 - u)
        return OURO if abs(k) < .6 else VERDE if k > 0 else AZUL
    return AZUL if u > 3 else VERDE


def cupula(t, cx, topo, base, raio):
    """Meia esfera coberta de escamas redondas, com a luz vinda da esquerda."""
    for y in range(topo, base):
        v = (base - y - .5) / (base - topo)
        meia = raio * math.sqrt(1 - v ** 2.1)
        lat = math.asin(v) / (math.pi / 2) * 26
        for x in range(round(cx - meia), round(cx + meia)):
            s = max(-1, min(1, (x + .5 - cx) / meia))
            volta = math.asin(s) / math.pi * 36
            lin = int(lat)
            fx = (volta + lin % 2 * .5) % 1
            queda = (2 * fx - 1) ** 2 * .5  # a ponta redonda deixa ver a fileira de baixo
            fy = lat - lin - queda
            if fy < 0 and lin:
                lin -= 1
                fx, fy = (volta + lin % 2 * .5) % 1, lat - lin
            eixo = math.floor(volta + lin % 2 * .5) + .5 - lin % 2 * .5
            tons = desenho_da_cupula(lin, abs((eixo + 4.5) % 9 - 4.5))
            luz = 2.7 - 1.7 * abs(s + .3) ** 1.5 + v * .4 + ((x + y) % 2 - .5) * .3
            if fy < .17 or (fy > .8 and lin == int(lat) - 1):
                luz -= 1.2  # vão entre escamas
            elif fy < .5 and .3 < fx < .6:
                luz += .9
            t.p(x, y, tons[max(0, min(4, round(luz)))])


def janela_nobre(t, b, cx, y, w, h, aceso, porta=False):
    """Vão em arco pleno do Teatro, com caixilho creme."""
    vao(t, b, cx, y, w, h, "porta" if porta else "fechada", "pleno", CREME, MADEIRA + ("#a87058",), aceso)
    if porta:
        return
    v, l = Tela(w, h, CREME[2]), Tela(w, h)
    vidro(v, l, 1, 1, w - 2, w // 2 - 1, aceso, 3, 20)
    vidro(v, l, 1, w // 2 + 2, w - 2, h - w // 2 - 3, aceso, 2, 9)
    encaixa(t, b, v, l, cx - w // 2, y, "pleno")


def teatro():
    """Corpo e pórtico em uma imagem só; a parte ao lado do pórtico, no terraço, fica vazia."""
    x0, y0, x1, y1 = d.TEATRO["corpo"]
    px0, py0, px1, py1 = d.TEATRO["portico"]
    w, h, corpo = (x1 - x0) * T, (py1 - y0) * T, (y1 - y0) * T
    esq, larg, alto = (px0 - x0) * T, (px1 - px0) * T, (py0 - y0) * T
    eixo = esq + larg // 2
    t, b = Tela(w, h), Tela(w, h)
    tons = tuple(mistura(c, "#7a3050", .3) for c in BARRO)
    ala = corpo - 176

    t.im.paste(agua(w, ala, tons, 150, 150), (0, 0))
    for x, claro in ((0, CREME[3]), (w - 7, CREME[2])):  # platibanda dos lados
        t.r(x, 0, 7, ala, claro)
        t.r(x + (6 if x == 0 else 0), 0, 1, ala, CREME[0])
        for y in range(8, ala, 32):
            t.r(x, y, 7, 5, CREME[4])
            t.r(x, y + 5, 7, 1, CREME[1])

    # tambor da cúpula, com óculos e cornija
    sombra(t, eixo - 134, 296, 276, 14, 110)
    t.r(eixo - 130, 238, 260, 62, ROSA[2])
    t.r(eixo - 130, 238, 26, 62, ROSA[3])
    t.r(eixo + 104, 238, 26, 62, ROSA[1])
    cornija(t, eixo - 134, 232, 268, CREME, True)
    cornija(t, eixo - 132, 292, 264, CREME)
    t.r(eixo - 132, 296, 264, 4, CREME[1])
    for i in range(10):
        pilastra(t, eixo - 128 + round(i * 27.8), 240, 6, 52, CREME)
    for i in range(9):
        cx = eixo - 111 + round(i * 27.8)
        vao(t, b, cx, 251, 10, 30, "fechada", "pleno", CREME, FOLHAS[1], False)
        b.r(cx - 3, 256, 6, 24, LUZ[1])
        b.r(cx - 2, 253, 4, 3, LUZ[0])
        b.r(cx - 2, 264, 4, 14, LUZ[2])
        b.im.paste((0, 0, 0, 0), (cx, 253, cx + 1, 281))
        b.im.paste((0, 0, 0, 0), (cx - 3, 266, cx + 3, 267))
    cup = Tela(w, h)
    cupula(cup, eixo, 52, 232, 124)
    # lanterna
    cup.r(eixo - 20, 50, 40, 6, OURO[2])
    cup.r(eixo - 20, 50, 40, 2, OURO[4])
    cup.r(eixo - 15, 28, 30, 22, CREME[2])
    cup.r(eixo - 18, 25, 36, 3, CREME[4])
    cup.r(eixo - 17, 28, 34, 1, CREME[0])
    for i in range(24):
        meia = round(14 * math.sqrt(1 - (i / 14) ** 2)) if i < 13 else 1
        c = (OURO, VERDE)[i // 3 % 2] if i < 13 else OURO
        cup.r(eixo - meia, 24 - i, 2 * meia, 1, c[2])
        cup.r(eixo - meia + 1, 24 - i, max(1, meia // 2), 1, c[4])
        cup.r(eixo + meia // 2, 24 - i, meia // 2, 1, c[1])
    for i in range(5):
        x = eixo - 14 + i * 6
        cup.r(x, 30, 1, 20, CREME[4])
        cup.r(x + 4, 30, 1, 20, CREME[0])
    t.im.alpha_composite(cup.im)
    acesa = cup.im.copy()  # a cúpula é iluminada por refletores: parte da cor dela não escurece
    acesa.putalpha(acesa.getchannel("A").point(lambda v: v * 165 // 255))
    b.im.alpha_composite(acesa)
    for i in range(4):
        b.r(eixo - 13 + i * 6, 31, 3, 18, LUZ[2])
        b.r(eixo - 13 + i * 6, 31, 3, 3, LUZ[1])

    # alas
    parede(t, 0, ala, w, 176, ROSA, 9)
    balaustrada(t, 0, ala, w, CREME, 14, 48)
    cornija(t, 0, ala + 14, w, CREME, True)
    sombra(t, 0, ala + 21, w, 4, 80)
    cornija(t, 0, ala + 91, w, CREME)
    sombra(t, 0, ala + 95, w, 3, 70)
    for yy in range(corpo - 74, corpo - 10, 9):  # térreo com juntas de pedra
        t.r(0, yy, w, 1, ROSA[1])
        t.r(0, yy + 1, w, 1, ROSA[3])
    t.r(0, corpo - 10, w, 10, CREME[1])
    t.r(0, corpo - 10, w, 2, CREME[3])
    t.r(0, corpo - 1, w, 1, CREME[0])
    for ini, fim, n in ((0, esq, 2), (esq + larg, w, 3)):
        passo = (fim - ini) / n
        for i in range(n):
            cx = round(ini + (i + .5) * passo)
            janela_nobre(t, b, cx, ala + 36, 22, 46, sorte(ini, i, 3) < .75)
            janela_nobre(t, b, cx, ala + 109, 22, 48, sorte(ini, i, 5) < .6)
        for i in range(n + 1):
            x = round(ini + i * passo) - 4
            x = min(max(x, ini + 1 if ini else 1), fim - 9)
            pilastra(t, x, ala + 21, 8, 70, CREME)
            pilastra(t, x, ala + 95, 8, 71, CREME)

    # pórtico: paredes, dois andares de colunas e térreo de cinco arcos
    sombra(t, esq + larg, ala + 14, 7, 162, 90)
    Y = alto
    parede(t, esq, Y + 64, larg, h - Y - 64, ROSA, 4)
    t.r(esq, Y + 80, larg, 48, ROSA[1])
    t.r(esq, Y + 144, larg, 80, ROSA[1])
    passo = 51
    vaos = [eixo + (i - 2) * passo for i in range(5)]
    for i, cx in enumerate(vaos):
        t.r(cx - 18, Y + 80, 36, 48, ROSA[2])
        t.r(cx - 18, Y + 144, 36, 80, ROSA[2])
        janela_nobre(t, b, cx, Y + 90, 20, 36, i in (0, 2, 4))
        janela_nobre(t, b, cx, Y + 158, 24, 58, i != 3)
    sombra(t, esq, Y + 80, larg, 8, 110)
    sombra(t, esq, Y + 144, larg, 10, 110)
    for i in range(6):
        x = eixo + round((i - 2.5) * passo)
        for dx in (-10, 2):
            xx = min(max(x + dx, esq + 2 + (12 if dx > 0 else 0)), esq + larg - 10 - (12 if dx < 0 else 0))
            coluna(t, xx, Y + 80, 7, 48, CREME)
            coluna(t, xx, Y + 144, 8, 72, CREME)
    for y in (Y + 64, Y + 128):  # entablamentos
        t.r(esq, y, larg, 16, CREME[3])
        cornija(t, esq - 3, y, larg + 6, CREME, True)
        t.r(esq, y + 14, larg, 2, CREME[1])
    balaustrada(t, esq, Y + 212, larg, CREME, 14, 51)
    cornija(t, esq - 3, Y + 226, larg + 6, CREME, True)
    t.r(esq, Y + 233, larg, 3, ROSA[1])
    for k, yy in enumerate(range(Y + 236, h - 10, 9)):  # térreo de pedra aparelhada
        t.r(esq, yy, larg, 9, ROSA[2])
        t.r(esq, yy, larg, 1, ROSA[3])
        t.r(esq, yy + 8, larg, 1, ROSA[1])
        for x in range(esq + 10 + k % 2 * 13, esq + larg, 26):
            t.r(x, yy, 1, 9, ROSA[1])
    t.r(esq, h - 10, larg, 10, CREME[1])
    t.r(esq, h - 10, larg, 2, CREME[3])
    t.r(esq, h - 1, larg, 1, CREME[0])
    for cx in vaos:
        janela_nobre(t, b, cx, h - 80, 30, 80, True, True)
    for i in range(6):  # pilastras e lanternas do térreo
        x = min(max(eixo + round((i - 2.5) * passo) - 4, esq + 1), esq + larg - 9)
        pilastra(t, x, Y + 236, 8, 90, CREME)
        t.r(x + 2, Y + 268, 4, 2, CONTORNO)
        t.r(x + 1, Y + 276, 6, 2, CONTORNO)
        b.r(x + 2, Y + 270, 4, 6, LUZ[2])
        b.r(x + 3, Y + 271, 2, 4, LUZ[3])

    # frontão curvo
    meia = larg // 2
    for i in range(-meia, meia):
        q = abs(i + .5) / meia
        sobe = 58 * math.sqrt(1 - (q / .74) ** 2) if q < .74 else 0
        yy = Y + 64 - max(round(sobe), 14)
        x = eixo + i
        t.r(x, yy, 1, Y + 64 - yy, ROSA[3])
        for k, c in enumerate((CREME[4], CREME[4], CREME[3], CREME[3], CREME[1], CREME[2], CREME[2], ROSA[0], ROSA[1])):
            if yy + k < Y + 64:
                t.p(x, yy + k, c)
        t.p(x, yy - 1, CREME[0])
    # relevo: medalhão com raios e guirlandas
    for i in range(-62, 63):
        q = abs(i)
        if q > 15:
            yy = Y + 44 + round(5 * math.sin((q - 15) / 47 * math.pi * 2.5)) + q // 16
            t.r(eixo + i, yy, 1, 3, CREME[3])
            t.p(eixo + i, yy, CREME[4])
            t.p(eixo + i, yy + 3, ROSA[1])
            if q % 9 == 0:
                t.r(eixo + i - 1, yy - 3, 3, 3, CREME[2])
    for r, c in ((15, ROSA[1]), (14, CREME[4]), (12, CREME[2]), (10, OURO[1]), (9, OURO[2])):
        for yy in range(-r, r + 1):
            m = round(math.sqrt(r * r - yy * yy))
            t.r(eixo - m, Y + 40 + yy, 2 * m, 1, c)
    t.desenho(eixo - 6, Y + 34, ("#....##....#", "##...##...##", ".#..#++#..#.", ".##.#++#.##.", "..########..", "..#.#..#.#..",
                                 "..#.#..#.#..", "..##.##.##..", "...######...", ".....##.....", "...######..."),
              {"#": OURO[4], "+": OURO[3]})  # lira
    for x, y in ((esq + 6, Y + 50), (esq + larg - 7, Y + 50), (eixo, Y + 6)):  # acrotérios
        t.r(x - 5, y - 4, 10, 4, CREME[3])
        t.r(x - 5, y - 4, 10, 1, CREME[4])
        for k, m in enumerate((1, 3, 4, 4, 3, 2)):
            t.r(x - m, y - 10 + k, 2 * m, 1, CREME[3])
            t.r(x - m, y - 10 + k, m, 1, CREME[4])
    linhas = ImageDraw.Draw(t.im)
    for x, a, z in ((0, 0, corpo - 1), (w - 1, 0, corpo - 1), (esq, corpo, h - 1), (esq + larg - 1, corpo, h - 1)):
        linhas.line((x, a, x, z), fill=rgba("#2f2035"))
    return Peca(t.im, (0, h), b.im, faixa=(w, -h + 6, 7, corpo - 6))


def luzes_teatro():
    """Focos dos refletores em metros: térreo, colunas, frontão, tambor da cúpula e alas."""
    x0, y0, x1, y1 = d.TEATRO["corpo"]
    px0, py0, px1, py1 = d.TEATRO["portico"]
    eixo = (px0 + px1) / 2
    focos = [(eixo + (i - 2) * 3.2, py1 - .5, 2.4, 4.2) for i in range(5)]
    focos += [(eixo + (i - 2.5) * 3.2, py0 + 13.5, 1.9, 5.4) for i in range(6)]
    focos += [(eixo, py0 + 3.6, 6.4, 2.6), (eixo, py0 + 7, 9, 2.2), (eixo, y0 + 16.8, 8.6, 2)]
    focos += [(x, y1 - .5, 2.4, 6.5) for x in (x0 + 3, px1 + 1.7, px1 + 5, px1 + 8.3)]
    return focos


# --- Paróquia ----------------------------------------------------------------------------
def cantaria(t, x, y, w, h, n=0):
    """Parede de pedra em fiadas."""
    for k, yy in enumerate(range(y, y + h, 10)):
        alto = min(10, y + h - yy)
        t.r(x, yy, w, alto, PEDRA[2])
        ini = -(k % 2) * 11
        for i, xx in enumerate(range(x + ini, x + w, 22)):
            v = sorte(i, k, n)
            xa, xb = max(xx, x), min(xx + 21, x + w)
            if v > .72:
                t.r(xa, yy, xb - xa, alto, mistura(PEDRA[2], PEDRA[3 if v > .86 else 1], .35))
            if xb < x + w:
                t.r(xb, yy, 1, alto, mistura(PEDRA[1], PEDRA[2], .4))
        t.r(x, yy, w, 1, mistura(PEDRA[2], PEDRA[3], .6))
        if alto == 10:
            t.r(x, yy + 9, w, 1, mistura(PEDRA[1], PEDRA[2], .4))


def paroquia():
    """Fachada virada para o jogador; a porta de verdade, da rua, é o degrau no lado esquerdo."""
    x0, y0, x1, y1 = d.PAROQUIA["lote"]
    w, h, a = (x1 - x0) * T, (y1 - y0) * T, d.PAROQUIA["fachada"] * T
    t, b = Tela(w, h), Tela(w, h)
    topo, N0, N1 = h - a, T, 176  # a nave ocupa de N0 a N1 e a torre, dali até o fim
    eixo = (N0 + N1) // 2
    ardosia = ("#343a58", "#48506e", "#5d6885", "#75829c", "#a0abb8")
    t.im.paste(agua(w - N0, topo + 8, ardosia, 56, 64), (N0, 0))
    # embasamento do lado da rua, com o degrau da porta lateral
    t.r(0, 0, N0, h, PEDRA[3])
    for y in range(0, h, 24):
        t.r(0, y, N0, 1, PEDRA[1])
    t.r(N0 - 4, 0, 4, h, PEDRA[1])
    t.r(0, 0, 1, h, PEDRA[4])
    dx0, dy0, dx1, dy1 = d.PAROQUIA["porta_rua"]
    ya, yb = (dy0 - y0) * T, (dy1 - y0) * T
    t.r(0, ya, N0, yb - ya, PEDRA[2])
    for i in range(4):
        t.r(i * 4, ya, 1, yb - ya, PEDRA[4])
        t.r(i * 4 + 3, ya, 1, yb - ya, PEDRA[1])
    for y in (ya - 4, yb):
        t.r(0, y, N0, 5, PEDRA[4])
        t.r(0, y + 4, N0, 1, PEDRA[0])
    b.r(N0 - 3, ya + 10, 3, yb - ya - 24, LUZ[1])
    b.r(N0 - 2, ya + 14, 2, yb - ya - 32, LUZ[2])

    # nave
    cantaria(t, N0, topo, N1 - N0, a)
    meia = (N1 - N0) // 2
    for i in range(-meia, meia):  # frontão de empena com ombros
        q = abs(i + .5) / meia
        sobe = round(58 * (1 - q / .72)) if q < .72 else 0
        yy = topo + 12 - max(sobe, 6)
        x = eixo + i
        t.r(x, yy, 1, topo + 12 - yy, PEDRA[2])
        for k, c in enumerate((4, 4, 3, 3, 1, 0)):
            t.p(x, yy + k, PEDRA[c])
    cornija(t, N0, topo + 12, N1 - N0, PEDRA, True)
    sombra(t, N0, topo + 19, N1 - N0, 3, 70)
    t.r(eixo - 1, topo - 62, 3, 18, PEDRA[4])  # cruz
    t.r(eixo - 5, topo - 57, 11, 3, PEDRA[4])
    t.r(eixo + 1, topo - 54, 1, 10, PEDRA[1])
    t.r(eixo - 5, topo - 54, 11, 1, PEDRA[1])
    for r, c in ((11, PEDRA[4]), (9, PEDRA[1]), (7, VIDRO[1])):  # nicho do frontão
        for yy in range(-r, r + 1):
            m = round(math.sqrt(r * r - yy * yy))
            t.r(eixo - m, topo - 12 + yy, 2 * m, 1, c)
    t.r(eixo - 1, topo - 19, 2, 14, PEDRA[3])
    t.r(eixo - 7, topo - 13, 14, 2, PEDRA[3])
    # rosácea
    cy = topo + 47
    for r, c in ((23, PEDRA[0]), (22, PEDRA[4]), (20, PEDRA[3]), (18, PEDRA[1]), (17, PEDRA[0])):
        for yy in range(-r, r):
            m = round(math.sqrt(r * r - (yy + .5) ** 2))
            t.r(eixo - m, cy + yy, 2 * m, 1, c)
    for yy in range(-16, 16):
        for xx in range(-16, 16):
            r, ang = math.hypot(xx + .5, yy + .5), (math.atan2(yy + .5, xx + .5) / math.pi * 4 + 8.5) % 1
            if r > 15.5 or 4.5 < r < 6 or (r >= 6 and abs(ang - .5) > .5 - 1.1 / r * 1.3):
                continue
            c = LUZ[3] if r < 3 else LUZ[2] if r < 4.6 else LUZ[2] if r < 10 else "#7fb4c8" if (r < 13) else LUZ[1]
            b.p(eixo + xx, cy + yy, c)
    for i, cx in enumerate((eixo - 52, eixo + 52)):
        janela_nobre_pedra(t, b, cx, topo + 32, 14, 32, i == 0)
    cornija(t, N0, topo + 76, N1 - N0, PEDRA)
    sombra(t, N0, topo + 80, N1 - N0, 2, 70)
    for x in (N0 + 1, eixo - 30, eixo + 22, N1 - 9):
        pilastra(t, x, topo + 20, 8, 56, PEDRA)
        pilastra(t, x, topo + 80, 8, a - 90, PEDRA)
    # torre
    TX, larg = N1, w - N1
    ty = topo - 80
    sombra(t, TX - 6, ty + 6, 6, topo - ty, 90)
    cantaria(t, TX, ty, larg, h - ty, 5)
    t.r(TX, ty, 3, h - ty, PEDRA[4])
    t.r(w - 5, ty, 5, h - ty, PEDRA[1])
    for y in (ty, topo + 12, topo + 76):
        cornija(t, TX - 3 if y != ty else TX - 4, y, larg + 4, PEDRA, True)
        sombra(t, TX, y + 7, larg, 3, 70)
    cx = TX + larg // 2
    for k in (-13, 13):  # sineira
        janela_nobre_pedra(t, b, cx + k, ty + 18, 16, 46, True, sino=True)
    balaustrada(t, TX + 1, topo - 6, larg - 2, PEDRA, 12)
    for r, c in ((13, PEDRA[0]), (12, PEDRA[4]), (10, PEDRA[1])):  # relógio
        for yy in range(-r, r):
            m = round(math.sqrt(r * r - (yy + .5) ** 2))
            t.r(cx - m, topo + 47 + yy, 2 * m, 1, c)
    for yy in range(-9, 9):
        m = round(math.sqrt(81 - (yy + .5) ** 2))
        b.r(cx - m, topo + 47 + yy, 2 * m, 1, LUZ[3] if yy < 3 else LUZ[2])
    b.r(cx - 1, topo + 40, 2, 8, CONTORNO)
    b.r(cx, topo + 47, 5, 2, CONTORNO)
    janela_nobre_pedra(t, b, cx, topo + 96, 18, 40, False)
    # coruchéu
    for i in range(48):
        m = max(1, round((larg // 2 - 3) * (1 - i / 48) ** 1.15))
        y = ty - 1 - i
        t.r(cx - m, y, 2 * m, 1, ardosia[1])
        t.r(cx - m, y, m, 1, ardosia[3 if i % 6 else 2])
        t.r(cx - m // 3, y, max(1, m // 2), 1, ardosia[2 if i % 6 else 1])
        t.p(cx - m, y, ardosia[4])
        t.p(cx + m, y, ardosia[0])
    t.r(cx - 1, ty - 64, 2, 17, PEDRA[4])
    t.r(cx - 4, ty - 60, 8, 2, PEDRA[4])
    for x in (TX + 1, w - 7):
        t.r(x, ty - 12, 6, 12, PEDRA[3])
        t.r(x, ty - 12, 2, 12, PEDRA[4])
        t.r(x + 1, ty - 16, 4, 4, PEDRA[3])
        t.r(x + 2, ty - 18, 2, 2, PEDRA[4])

    # embasamento e três portas
    t.r(0, h - 10, w, 10, PEDRA[1])
    t.r(0, h - 10, w, 2, PEDRA[3])
    t.r(0, h - 1, w, 1, PEDRA[0])
    vao(t, b, eixo, h - 72, 32, 72, "porta", "pleno", PEDRA, FOLHAS[1], True)
    for cx in (eixo - 52, eixo + 52):
        vao(t, b, cx, h - 58, 24, 58, "porta", "pleno", PEDRA, FOLHAS[1], cx < eixo)
    for cx in (eixo - 26, eixo + 26):  # lanternas
        t.r(cx - 2, h - 52, 4, 2, CONTORNO)
        b.r(cx - 2, h - 50, 4, 6, LUZ[2])
        b.r(cx - 1, h - 49, 2, 4, LUZ[3])
    linhas = ImageDraw.Draw(t.im)
    linhas.line((w - 1, 0, w - 1, h), fill=rgba("#2f2035"))
    return Peca(t.im, (0, h), b.im, faixa=(w, 6 - h, 7, h - 6))


def janela_nobre_pedra(t, b, cx, y, w, h, aceso, sino=False):
    """Janela alta da Paróquia ou vão da torre com sino."""
    vao(t, b, cx, y, w, h, "fechada", "pleno", PEDRA, PEDRA, aceso)
    v, l = Tela(w, h, VIDRO[0]), Tela(w, h)
    if sino:
        l.r(0, 0, w, h, "#7a4038")
        l.r(0, h // 2, w, h, LUZ[0])
        l.r(0, h - 8, w, 8, LUZ[1])
        l.r(w // 2 - 1, 4, 2, 10, CONTORNO)
        for k, m in enumerate((2, 3, 4, 4, 4, 5, 5, 6, 6)):
            l.r(w // 2 - m, 12 + k, 2 * m, 1, OURO[1])
            l.r(w // 2 - m + 1, 12 + k, 2, 1, OURO[3])
        l.r(w // 2 - 1, 21, 2, 3, OURO[0])
    else:
        vidro(v, l, 1, 1, w - 2, h - 2, aceso, 2, 8)
    encaixa(t, b, v, l, cx - w // 2, y, "pleno")


def luzes_paroquia():
    """Focos dos refletores em metros: portas, torre e degrau da rua."""
    x0, _, x1, y1 = d.PAROQUIA["lote"]
    eixo = x0 + 6
    return [(eixo - 3.2, y1 - .3, 2.3, 4), (eixo, y1 - .3, 2.8, 6), (eixo + 3.2, y1 - .3, 2.3, 4),
            (x1 - 2, y1 - .5, 2.2, 7), (x1 - 2, y1 - 11.5, 2.6, 4), (x0 + .3, y1 - 11, 2.4, 2.8)]
