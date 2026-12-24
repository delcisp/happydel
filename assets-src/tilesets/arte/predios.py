"""Prédios do Largo: casarões, bares, frente do Tambaqui de Boa e a pedra da Paróquia."""
import colorsys
import math
from functools import lru_cache

from PIL import Image, ImageDraw

from base import CONTORNO, Tela, ladrilha, rgba, sorte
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
            vao(t, b, cx, chao - alto, larg, alto, "porta", arco, mold, folha, True)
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


def frente_bar(w, a, n, c, mold, folhas):
    """Fachada de bar com vãos abertos, ainda sem o toldo."""
    t, b = Tela(w, a), Tela(w, a)
    parede(t, 0, 0, w, a, c, n)
    cornija(t, 0, 0, w, mold, True)
    vaos = w // 46
    for i in range(vaos):
        salao(t, b, round((i + .5) * w / vaos) - 17, a - 51, folhas)
    return t.im, b.im


def frente_tambaqui(w, a):
    """Fachada branca e azul com varanda corrida no andar de cima."""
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
    t.r(0, 47, w, 11, BRANCO[2])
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
    return t.im, b.im


# --- Pedra da Paróquia, montada em lado.py ----------------------------------------------------------------------------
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


def janela_pedra(t, b, cx, y, w, h, aceso, sino=False):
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
