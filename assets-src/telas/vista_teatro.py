"""Vista do telescópio do Largo, 480 x 270: o Teatro Amazonas de frente, à noite.

Uso: python3 assets-src/telas/vista_teatro.py
Grava public/assets/ui/vista-teatro.png e vista-teatro-brilho.png, só com o que cintila.

Cada pixel guarda um material (uma rampa de cores, do escuro ao claro) e um nível de luz. A luz dos
refletores, dos postes e das janelas soma no nível; a cor só sai no fim, em degraus com xadrez.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "assets-src/tilesets/arte"))

from base import rgba, sorte  # noqa: E402

SAIDA = RAIZ / "public/assets/ui"
W, H = 480, 270
CX = 240  # eixo do Teatro, entre as colunas 239 e 240
CHAO = 200  # pé da fachada, no alto do terraço
RUA = 225  # pé da escadaria
PRACA = 235  # começo das ondas
OLHO = 214  # altura dos olhos de quem está na praça

# Rampas, do escuro ao claro: sombra violeta, cor própria e luz quente
RAMPAS = {
    "ceu": ("#080b22", "#0b1030", "#10173f", "#17204f", "#212b60", "#303970", "#454a80", "#635f90"),
    "rosa": ("#2b1b3b", "#4b2b4b", "#744056", "#a05c62", "#c87f72", "#e5a187", "#f6c3a0", "#ffe0bc"),
    "creme": ("#33294c", "#57496a", "#85738a", "#b19d9c", "#d8c5ac", "#f0e0be", "#fcf2d6", "#fffdf0"),
    "ouro": ("#3a2036", "#6a3a35", "#98602f", "#c48a30", "#e2b03e", "#f4cd5c", "#fee48c", "#fff6c8"),
    "azul": ("#131640", "#1a2563", "#223c8e", "#2d5cb6", "#4181d4", "#66a7e8", "#9bccf4", "#d4ecfb"),
    "verde": ("#0f2536", "#143f43", "#1b5e4c", "#268055", "#40a163", "#6cc079", "#a3da98", "#d8f1c2"),
    "telha": ("#231430", "#3d1d39", "#5c2a3d", "#7f3b40", "#a45245", "#c4704f", "#df9465", "#f3bc88"),
    "vidro": ("#4a2234", "#7c3834", "#b45a30", "#e18a35", "#f8b548", "#ffd56e", "#ffeca4", "#fffbe0"),
    "folha": ("#0a1a28", "#0f2a34", "#164038", "#21593c", "#377840", "#5d9947", "#93bb58", "#cddc83"),
    "tronco": ("#160f22", "#291a2d", "#432a35", "#633f3c", "#875b46", "#ab7c55", "#cda26c", "#ecca92"),
    "tijolo": ("#2a1736", "#4a2140", "#702e44", "#964044", "#b95a4a", "#d67d58", "#eba674", "#fad09c"),
    "pedra": ("#201f3e", "#343556", "#50506f", "#727085", "#989298", "#bcb2a8", "#dccfb8", "#f6ebd0"),
    "clara": ("#2e2e55", "#44466c", "#626280", "#878290", "#aea39c", "#d0bfa4", "#ead7b0", "#fbecc8"),
    "escura": ("#12132f", "#1c1f43", "#2a2d56", "#3d3e65", "#575470", "#776c78", "#9b8778", "#c2a680"),
    "asfalto": ("#14142f", "#1d1d3d", "#29284b", "#393655", "#51485e", "#706064", "#977d68", "#c4a274"),
    "ferro": ("#0b0b1d", "#15162d", "#222540", "#343a58", "#505874", "#77809a", "#a8afbe", "#dfe2e0"),
    "bronze": ("#12111f", "#22202c", "#393439", "#584d45", "#7e6c52", "#a68f64", "#cfb880", "#f0dfac"),
}
NOMES = list(RAMPAS)
CORES = np.array([[rgba(c)[:3] for c in RAMPAS[n]] for n in NOMES], np.float32)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) / 16 - .47

Y, X = np.mgrid[0:H, 0:W]
YC, XC = Y + .5, X + .5
D = XC - CX  # distância ao eixo, com sinal
LADO = np.abs(D)
material = np.zeros((H, W), np.uint8)
nivel = np.zeros((H, W), np.float32)
liso = np.zeros((H, W), bool)  # sem xadrez: peças pequenas ficam nítidas
brilho = np.zeros((H, W, 4), np.float32)


# --- Pincéis -----------------------------------------------------------------------
def pinta(onde, nome, luz, nitido=True):
    """Troca o material de `onde`. `luz` é um número ou um mapa do tamanho da tela."""
    material[onde] = NOMES.index(nome)
    nivel[onde] = luz[onde] if isinstance(luz, np.ndarray) else luz
    liso[onde] = nitido
    brilho[onde] = 0


def caixa(x0, y0, x1, y1):
    m = np.zeros((H, W), bool)
    m[max(0, int(y0)):max(0, int(y1)), max(0, int(x0)):max(0, int(x1))] = True
    return m


def ret(x, y, w, h, nome, luz, nitido=True):
    pinta(caixa(x, y, x + w, y + h), nome, luz, nitido)


def dois(dx, y, w, h, nome, luz):
    """O mesmo retângulo nos dois lados do eixo; `dx` é a borda de dentro."""
    ret(CX + dx, y, w, h, nome, luz)
    ret(CX - dx - w, y, w, h, nome, luz)


def soma(onde, quanto):
    nivel[onde] += quanto[onde] if isinstance(quanto, np.ndarray) else quanto


def poligono(pts):
    im = Image.new("1", (W, H))
    ImageDraw.Draw(im).polygon([(round(x), round(y)) for x, y in pts], fill=1)
    return np.asarray(im).copy()


def traco(pts, largura=1):
    im = Image.new("1", (W, H))
    ImageDraw.Draw(im).line([(round(x), round(y)) for x, y in pts], fill=1, width=largura)
    return np.asarray(im).copy()


def elipse(cx, cy, rx, ry):
    return ((XC - cx) / rx) ** 2 + ((YC - cy) / ry) ** 2 <= 1


def arco(cx, y, w, h):
    """Vão em arco pleno, com o alto em `y`."""
    r = w / 2
    dentro = np.abs(XC - cx) < r
    return dentro & (YC < y + h) & (YC > y) & ((YC >= y + r) | (np.hypot(XC - cx, YC - y - r) <= r))


def acende(onde, cor, forca):
    """Marca no arquivo de brilho o que vai cintilar."""
    brilho[onde] = (*rgba(cor)[:3], 0)
    brilho[..., 3][onde] = forca[onde] if isinstance(forca, np.ndarray) else forca


def ruido(sx, sy, semente):
    """Mapa de 0 a 1 em blocos de sx por sy."""
    gerador = np.random.RandomState(semente)
    grade = gerador.rand(H // sy + 2, W // sx + 2).astype(np.float32)
    return grade[Y // sy, X // sx]


def nuvem(sx, sy, semente):
    """Ruído suave, para nuvens e gramado."""
    gerador = np.random.RandomState(semente)
    im = Image.fromarray(gerador.rand(H // sy + 3, W // sx + 3).astype(np.float32))
    return np.asarray(im.resize((W, H), Image.Resampling.BICUBIC))


# --- Céu ---------------------------------------------------------------------------
LUA = (119, 37, 12)


def ceu():
    luz = .3 + 3.1 * (YC / 165) ** 1.35
    luz += 1.5 * np.exp(-(D / 175) ** 2 - ((YC - 105) / 75) ** 2)  # clarão do Teatro
    pinta(np.ones((H, W), bool), "ceu", luz)
    faixa = np.exp(-(((XC - 300) * .42 + (YC - 58)) / 21) ** 2)  # Via Láctea
    soma(np.ones((H, W), bool), faixa * (nuvem(30, 13, 5) * 1.5 + nuvem(9, 6, 6) * .9))
    mx, my, r = LUA
    dist = np.hypot(XC - mx, YC - my)
    soma(dist < 46, np.clip(1.9 * (1 - dist / 46), 0, 2))
    fiapos = np.clip(nuvem(66, 8, 11) + nuvem(24, 5, 12) * .5 - .93, 0, 1) * 3.4
    soma(np.ones((H, W), bool), fiapos * np.clip((YC - 12) / 36, 0, 1))
    for n in range(640):
        x, y = int(sorte(n, 1) * W), int(sorte(n, 2) ** 1.25 * 168)
        na_faixa = faixa[y, x] > .35
        if dist[y, x] < r + 5 or (n % 3 == 0 and not na_faixa):
            continue
        forte = sorte(n, 3)
        ponto = caixa(x, y, x + 1, y + 1)
        pinta(ponto, "ceu" if forte < .6 else "clara", 4.6 + 5 * forte if forte < .45 else 5.6)  # as que cintilam ficam mais fracas aqui
        if forte > .55:
            acende(ponto, "#fffaf0" if n % 2 else "#cfe2ff", 230)
        if forte > .955:  # estrela grande, em cruz
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                braco = caixa(x + a, y + b, x + a + 1, y + b + 1)
                pinta(braco, "ceu", 6.2)
                acende(braco, "#b9cdf6", 170)
    # lua quase cheia, com mares e a borda da direita na sombra
    disco = dist <= r
    luz = 6.6 - 3.2 * np.clip((XC - mx + 1) / r, 0, 1) ** 2 - 1.2 * np.clip((YC - my) / r, 0, 1)
    for a, b, q in ((-4, -4, 3.4), (1, -2, 2.6), (3, 4, 3), (-3, 4, 2), (5, -4, 1.7)):
        luz -= 1.15 * (np.hypot(XC - mx - a, YC - my - b) < q)
    pinta(disco, "creme", luz)


# --- Teatro ------------------------------------------------------------------------
MEIA = 160  # meia largura do prédio
PORTICO = 88
VAOS = (-60, -30, 0, 30, 60)
APOIOS = (-75, -45, -15, 15, 45, 75)
ALA = 122  # eixo das janelas das alas
TERREO, GALERIA, ATICO, FRONTAO = 158, 117, 97, 91  # alto de cada andar


def cupula():
    raio, tambor = 73, 76
    base, topo = 66, 21
    # tambor verde com losangos, friso e faixa de vidro
    s = D / tambor
    dentro = np.abs(s) < 1
    volta = np.degrees(np.arcsin(np.clip(s, -1, 1)))
    volume = 1.3 * np.sqrt(np.clip(1 - s ** 2, 0, 1))
    curva = 2.4 * np.sqrt(np.clip(1 - s ** 2, 0, 1))  # o tambor é redondo: a frente desce
    yy = YC - curva
    luz = 2.4 + volume + (yy - base) * .04 - .5 * s
    pinta(dentro & (yy >= base - 3) & (yy < 96), "verde", luz)
    losango = np.abs((volta + 90) % 30 - 15) / 8 + np.abs(yy - 82) / 7
    pinta(dentro & (yy > 74) & (yy < 90) & (losango < 1), "ouro", luz + .4)
    pinta(dentro & (yy > 74) & (yy < 90) & (losango < .45), "azul", luz + .6)
    vidraca = dentro & (yy >= base + 1) & (yy < base + 7)
    pinta(vidraca, "ouro", luz)
    vidro = vidraca & ((volta + 90) % 7.5 > 1.7) & (yy >= base + 2) & (yy < base + 6)
    pinta(vidro, "vidro", 4.6 - 2.2 * np.abs(s))
    acende(vidro & (np.abs(s) < .9), "#ffe9a0", 120)
    for y, luzes in ((base - 3, 1.6), (base - 2, 1), (base - 1, .2), (base + 7, 1.5), (base + 8, .2)):
        pinta(dentro & (np.floor(yy) == y), "creme", luz + luzes)
    # calota com escamas: ouro, losangos azuis e vermelhos e linhas verdes entre os gomos
    v = np.clip((base - YC) / (base - topo), 0, 1)
    meia = raio * np.sqrt(np.clip(1 - v ** 2.15, 0, 1))
    calota = (YC < base) & (YC > topo) & (LADO < meia)
    s = np.clip(D / np.maximum(meia, 1), -1, 1)
    volta = np.degrees(np.arcsin(s))
    gomo = np.abs((volta + 90) % 45 - 22.5)
    altura = np.degrees(np.arcsin(v))  # latitude, para o desenho encolher perto do alto
    luz = 4.3 - 2.1 * np.abs(s + .18) ** 2.2 - 1.1 * v + .5 * (1 - v) ** 3
    fila = np.floor(altura / 4.6)
    corre = (volta + 90) / 6 * np.maximum(.45, np.cos(np.radians(altura))) + fila % 2 * .5
    escama = np.where((altura / 4.6) % 1 < .34, -.75, np.where((altura / 4.6) % 1 > .7, .5, 0))
    luz = luz + escama - .45 * ((corre % 1) < .2)
    pinta(calota, "ouro", luz)
    k = gomo / 13.5 + np.abs(altura - 27) / 21
    pinta(calota & (k < 1.13), "verde", luz - .1)
    pinta(calota & (k < 1), "azul", luz + .1)
    pinta(calota & (k < .62), "ouro", luz + .8)
    pinta(calota & (k < .42), "tijolo", luz + .5)
    pequeno = (22.5 - gomo) / 7 + np.abs(altura - 53) / 9
    pinta(calota & (pequeno < 1), "azul", luz)
    pinta(calota & (pequeno < .45), "ouro", luz + .8)
    barra = calota & (altura < 8)
    pinta(barra, "verde", luz)
    pinta(barra & ((volta + 90) % 9 < 4.5) & (altura > 2.5) & (altura < 7), "ouro", luz + .6)
    pinta(calota & (meia - LADO < 1.2) & (D < 0), "azul", 5.2)  # fio de luar
    # lanterna do alto
    for y in range(6):
        ret(CX - 11 - y, topo - 2 + y, 22 + 2 * y, 1, "verde", 4.8 - .3 * y)
        ret(CX + 4 + y, topo - 2 + y, 7, 1, "verde", 2.6)
    ret(CX - 7, topo - 9, 14, 7, "verde", 3.2)
    for x in (-6, -2, 2):
        ret(CX + x, topo - 8, 4, 5, "vidro", 5.6)
        ret(CX + x + 3, topo - 9, 1, 7, "verde", 3.4)
    acende(caixa(CX - 6, topo - 8, CX + 5, topo - 3), "#fff3c0", 150)
    ret(CX - 9, topo - 10, 18, 1, "creme", 5.6)
    for k, m in enumerate((8, 7, 5, 3, 2)):
        ret(CX - m, topo - 11 - k, 2 * m, 1, "verde", 4.4 - .2 * k)
        ret(CX - m, topo - 11 - k, max(1, m), 1, "verde", 5.2)
    ret(CX - 1, topo - 18, 2, 3, "ouro", 6)


def telhado():
    """Água da frente atrás do frontão, lados das alas e platibanda."""
    def telhas(onde, luz):
        pinta(onde, "telha", luz - .9 * (X % 4 == 0) + .45 * (X % 4 == 1) - .5 * (Y % 5 == 0))
    base = np.full((H, W), 2.7, np.float32)
    for lado in (-1, 1):
        telhas(poligono([(CX + lado * (MEIA - 4), 91), (CX + lado * (MEIA - 34), 77), (CX, 77), (CX, 91)]), base - .5)
    telhas(poligono([(CX - 118, 91), (CX, 62), (CX + 118, 91)]), base + .5)
    for lado in (-1, 1):
        for k, luz in enumerate((5.5, 4, 2)):
            pinta(traco([(CX + lado * 118, 90 + k), (CX, 61 + k)]), "telha", luz)
        for k, luz in enumerate((6, 5, 3)):
            pinta(traco([(CX + lado * (MEIA - 4), 88 + k), (CX + lado * (MEIA - 34), 75 + k)]), "creme", luz)


def cornija(x0, x1, y, h=6, denticulos=True):
    """Faixa saliente: aresta clara, dentículos e sombra embaixo."""
    ret(x0, y, x1 - x0, h, "creme", 4)
    ret(x0 - 3, y - 1, x1 - x0 + 6, 1, "creme", 6.4)
    ret(x0 - 3, y, x1 - x0 + 6, 1, "creme", 5.2)
    ret(x0 - 2, y + 1, x1 - x0 + 4, 1, "creme", 2.7)
    if denticulos:
        faixa = caixa(x0, y + 2, x1, y + 4)
        pinta(faixa & ((X - x0) % 3 < 2), "creme", 5.1)
        pinta(faixa & ((X - x0) % 3 == 2), "creme", 2)
    soma(caixa(x0, y + h, x1, y + h + 3), -1.5)
    soma(caixa(x0, y + h + 3, x1, y + h + 5), -.6)


def coluna(cx, y, h, larg=6):
    """Fuste redondo com canelura, capitel e base. `cx` é o eixo, entre dois pixels."""
    x = cx - larg // 2
    for i, luz in enumerate((4.1, 5.9, 5, 5.5, 4, 2.5) if larg == 6 else (4.6, 5.8, 4.3, 2.7)):
        ret(x + i, y, 1, h, "creme", luz)
    ret(x - 1, y, larg + 2, 1, "creme", 6)
    ret(x - 1, y + 1, larg + 2, 1, "creme", 4.6)
    ret(x, y + 2, larg, 1, "creme", 5.8)
    ret(x, y + 4, larg, 1, "creme", 3)
    if h > 20:  # folhas do capitel
        for i in range(0, larg, 2):
            ret(x + i, y + 3, 1, 2, "creme", 6.2)
    ret(x - 1, y + h - 2, larg + 2, 2, "creme", 5.2)
    ret(x - 1, y + h - 1, larg + 2, 1, "creme", 3.6)
    ret(x + larg, y + 2, 1, h - 4, "rosa", 1.6)  # sombra na parede


def pilastra(x, y, w, h):
    ret(x, y, w, h, "creme", 4.3)
    ret(x, y, 1, h, "creme", 5.8)
    ret(x + w - 1, y, 1, h, "creme", 2.6)
    ret(x + 2, y + 5, w - 4, h - 10, "creme", 3.5)
    ret(x + 2, y + 5, 1, h - 10, "creme", 2.6)
    for yy, luz in ((y, 6.2), (y + 1, 5), (y + 2, 3.2), (y + h - 3, 5.8), (y + h - 1, 3)):
        ret(x - 1, yy, w + 2, 1, "creme", luz)


def balaustrada(x0, x1, y, h=8, nome="creme", luz=4.8):
    faixa = caixa(x0, y, x1, y + h)
    pinta(faixa, "rosa", 1.5)
    pinta(faixa & ((X - x0) % 3 != 2), nome, luz - .5)
    pinta(faixa & ((X - x0) % 3 == 0), nome, luz + .5)
    pinta(faixa & ((X - x0) % 3 == 2) & (Y > y + 1) & (Y < y + h - 1), "rosa", 1.4)
    ret(x0, y, x1 - x0, 1, nome, luz + 1.6)
    ret(x0, y + 1, x1 - x0, 1, nome, luz - .9)
    ret(x0, y + h - 1, x1 - x0, 1, nome, luz - .3)


def janela(cx, y, w, h, forte=1.0, travessas=6):
    """Vidraça acesa em arco, com caixilho; mais clara no meio, como se houvesse um lustre."""
    vao = arco(cx, y, w, h)
    lustre = np.hypot((XC - cx) / (w * .75), (YC - y - h * .42) / (h * .6))
    pinta(vao, "vidro", 6.7 * forte - 2.3 * lustre)
    acende(vao & (lustre < .75), "#fff4c4", 110)
    grade = (np.abs(XC - cx) < 1) | ((np.floor(YC - y) % travessas == travessas - 1) & (YC > y + w / 2 - 1))
    pinta(vao & grade, "creme", 5.2)
    borda = vao & ~(arco(cx, y + 1, w - 2, h))
    pinta(borda, "creme", 5.4)
    ret(cx - w // 2, y + h - 1, w, 1, "creme", 4)


def moldura(cx, y, w, h, m=2):
    fora = arco(cx, y - m, w + 2 * m, h + m)
    pinta(fora, "creme", 4.6)
    pinta(fora & ~arco(cx + 1, y - m + 1, w + 2 * m, h + m), "creme", 6.2)
    pinta(fora & ~arco(cx - 1, y - m, w + 2 * m, h + m), "creme", 3)


def parede(x0, y0, x1, y1, luz=3.6):
    m = caixa(x0, y0, x1, y1)
    pinta(m, "rosa", luz + (nuvem(17, 9, 21) - .5) * .5, False)


def bossagem(x0, y0, x1, y1):
    """Pedra do térreo, em fiadas com junta marcada."""
    m = caixa(x0, y0, x1, y1)
    fiada = (Y - y0) // 6
    junta = ((Y - y0) % 6 == 0) | ((X + fiada % 2 * 7) % 14 == 0)
    soma(m & junta, -1)
    soma(m & ((Y - y0) % 6 == 1) & ~junta, .45)


def ala(lado):
    """Uma das alas; as peças são simétricas, a luz não."""
    x0, x1 = (CX - MEIA, CX - PORTICO) if lado < 0 else (CX + PORTICO, CX + MEIA)
    cx = CX + lado * ALA
    parede(x0, 91, x1, CHAO)
    bossagem(x0, TERREO + 6, x1, CHAO - 6)
    ret(x0 - 1, CHAO - 7, x1 - x0 + 2, 7, "pedra", 4)
    ret(x0 - 1, CHAO - 7, x1 - x0 + 2, 1, "pedra", 6)
    # painéis com friso claro, no andar do meio
    for a in (-1, 1):
        x = cx + a * 20 - 5
        ret(x, 128, 10, 20, "rosa", 5)
        ret(x + 1, 129, 9, 19, "rosa", 2.7)
        ret(x + 1, 129, 8, 18, "rosa", 4)
    # janela em meia-lua do alto
    moldura(cx, 100, 24, 12)
    janela(cx, 100, 24, 12, 1, 9)
    ret(cx - 15, 111, 30, 2, "creme", 5.6)
    # janela nobre: frontãozinho, balcão e dois consolos
    ret(cx - 10, 126, 20, 26, "creme", 4.4)
    ret(cx - 10, 126, 1, 26, "creme", 6)
    ret(cx + 9, 126, 1, 26, "creme", 2.8)
    pinta(poligono([(cx - 13, 126), (cx, 119), (cx + 12, 126)]), "creme", 5.3)
    pinta(poligono([(cx - 7, 125), (cx, 121), (cx + 6, 125)]), "rosa", 3)
    ret(cx - 13, 126, 26, 1, "creme", 6.4)
    ret(cx - 12, 127, 24, 1, "creme", 2.4)
    janela(cx, 130, 14, 22)
    balaustrada(cx - 13, cx + 14, 146, 7)
    ret(cx - 15, 152, 30, 2, "creme", 5.6)
    # térreo
    moldura(cx, 168, 16, 25, 3)
    janela(cx, 168, 16, 25)
    ret(cx - 2, 163, 4, 5, "creme", 6)
    for y in (91, GALERIA - 1, TERREO - 5):
        cornija(x0, x1, y, 6, y != TERREO - 5)
    fora = x0 + 1 if lado < 0 else x1 - 11
    dentro = x1 - 12 if lado < 0 else x0 + 2
    for y, h in ((97, 19), (122, 31), (159, 34)):
        pilastra(fora, y, 10, h)
        pilastra(dentro, y, 10, h)
    # platibanda do alto, com vasos
    balaustrada(x0 + 2, x1 - (0 if lado < 0 else 2), 83, 7)
    for x in (x0 + 1, x1 - 10):
        ret(x, 82, 9, 8, "creme", 4.6)
        ret(x, 82, 9, 1, "creme", 6.2)
        ret(x + 7, 83, 2, 7, "creme", 3)
    vaso = x0 + 5 if lado < 0 else x1 - 5
    pinta(elipse(vaso, 77, 3, 2.6), "creme", 4.8)
    ret(vaso - 1, 79, 2, 3, "creme", 4)
    ret(vaso - 3, 74, 6, 1, "creme", 6)
    ret(vaso - 1, 72, 2, 2, "creme", 5.4)


def lustre_da_porta(cx, y):
    ret(cx, y, 1, 4, "ferro", 1)
    ret(cx - 1, y + 4, 3, 4, "vidro", 7)
    acende(caixa(cx - 1, y + 4, cx + 2, y + 8), "#ffffff", 200)


def portico():
    x0, x1 = CX - PORTICO, CX + PORTICO
    soma(caixa(x1, 95, x1 + 5, CHAO), -1.3)  # sombra na ala
    soma(caixa(x0 - 3, 95, x0, CHAO), -.7)
    parede(x0, FRONTAO, x1, CHAO, 3.8)

    # térreo: cinco arcos com a galeria acesa lá dentro
    bossagem(x0, TERREO + 7, x1, CHAO)
    for vao_x in VAOS:
        cx = CX + vao_x
        anel = arco(cx, TERREO + 9, 26, 40)
        gomos = np.floor(np.degrees(np.arctan2(YC - TERREO - 22, XC - cx)) / 15) % 2
        pinta(anel, "rosa", 4.6 + gomos * .8)
        vao = arco(cx, TERREO + 12, 20, CHAO - TERREO - 12)
        fundo = 3.6 - .11 * (YC - TERREO - 12) - .9 * (np.abs(XC - cx) / 10) ** 2
        pinta(vao, "vidro", fundo)
        pinta(vao & ~arco(cx + 2, TERREO + 12, 20, 40), "tijolo", 2.1)  # espessura da parede
        porta = arco(cx + 1, TERREO + 18, 12, CHAO - TERREO - 18)
        pinta(porta, "creme", 4.4)
        pinta(arco(cx + 1, TERREO + 19, 10, CHAO - TERREO - 19), "vidro", 6.6 - np.abs(YC - TERREO - 27) * .11)
        acende(arco(cx + 1, TERREO + 19, 10, 15), "#fff4c4", 105)
        ret(cx, TERREO + 19, 2, CHAO - TERREO - 19, "creme", 4)
        for y in (TERREO + 24, TERREO + 31):
            ret(cx - 4, y, 10, 1, "creme", 4.6)
        ret(cx - 4, CHAO - 8, 4, 7, "tijolo", 4)
        ret(cx + 2, CHAO - 8, 4, 7, "tijolo", 4)
        lustre_da_porta(cx, TERREO + 12)
        ret(cx - 2, TERREO + 7, 4, 5, "creme", 6.2)  # pedra de fecho
        ret(cx + 1, TERREO + 8, 1, 4, "creme", 3.6)
    for a in APOIOS:
        ret(CX + a - 5, CHAO - 8, 10, 8, "pedra", 4.4)
        ret(CX + a - 5, CHAO - 8, 10, 1, "pedra", 6.4)
        ret(CX + a - 5, TERREO + 21, 10, 2, "creme", 5.4)
        ret(CX + a - 5, TERREO + 23, 10, 1, "rosa", 2)
    for x in (x0, x1 - 9):  # maciços das pontas
        pilastra(x, TERREO + 7, 9, CHAO - TERREO - 14)

    # galeria principal, atrás das colunas
    a, b = x0 + 9, x1 - 9
    y0, piso = GALERIA + 6, TERREO - 9
    fundo = caixa(a, y0, b, piso + 3)
    pinta(fundo, "rosa", 3.1 + .035 * (YC - y0) - .8 * (np.cos(D / 30 * math.tau) < -.6))
    for vao_x in VAOS:
        cx = CX + vao_x
        moldura(cx, y0 + 6, 14, 28)
        janela(cx, y0 + 6, 14, 28)
        ret(cx - 1, y0 + 3, 2, 3, "creme", 6)
    soma(caixa(a, y0, b, y0 + 3), -1.6)
    balaustrada(a, b, piso - 4, 9, "creme", 4.6)
    for ap in APOIOS:
        cx = CX + ap
        ret(cx - 4, piso - 4, 8, 9, "creme", 4.8)
        ret(cx - 4, piso - 4, 8, 1, "creme", 6.6)
        ret(cx + 3, piso - 3, 1, 8, "creme", 2.8)
        coluna(cx, y0, piso - 4 - y0)
    for x in (x0 + 5, x1 - 5):
        ret(x - 5, piso - 4, 9, 9, "creme", 4.8)
        ret(x - 5, piso - 4, 9, 1, "creme", 6.6)
        coluna(x, y0, piso - 4 - y0)

    # galeria de cima: colunas curtas e janelas baixas
    y1 = ATICO + 6
    pinta(caixa(a, y1, b, GALERIA), "rosa", 2.7)
    for vao_x in VAOS:
        cx = CX + vao_x
        ret(cx - 9, y1 + 2, 18, 9, "creme", 5)
        ret(cx - 8, y1 + 3, 16, 7, "vidro", 6.6 - np.abs(XC - cx) * .22)
        acende(caixa(cx - 6, y1 + 3, cx + 6, y1 + 9), "#fff0b4", 100)
        for x in (-4, 0, 4):
            ret(cx + x - (x == 0), y1 + 3, 1 + (x == 0), 7, "creme", 4.4)
    soma(caixa(a, y1, b, y1 + 2), -1.4)
    for ap in APOIOS:
        coluna(CX + ap, y1, GALERIA - y1)
    for x in (x0 + 5, x1 - 5):
        coluna(x, y1, GALERIA - y1)
    cornija(x0, x1, TERREO, 7)
    cornija(x0, x1, GALERIA, 6)
    cornija(x0, x1, ATICO, 6)
    frontao()


def frontao():
    """Arco abatido com friso em relevo e o escudo entre duas figuras."""
    meia, alto = PORTICO + 5, 34
    base = ATICO
    m = np.clip(1 - (D / meia) ** 2, 0, 1)
    borda = base - alto * np.sqrt(m)
    dentro = (YC > borda) & (YC < base) & (LADO < meia)
    pinta(dentro, "rosa", 4.1 - .03 * (base - YC), False)
    fundo = (1 - np.hypot(D / meia, (base - YC) / alto)) * alto * (1 + .7 * (LADO / meia) ** 3)
    for de, ate, luz in ((-1, 1, 6.8), (1, 2, 5.6), (2, 3, 3), (3, 5, 4.8), (5, 6, 6.2), (6, 7, 4.3), (7, 8, 2),
                         (8, 9, 2.8)):
        pinta(dentro & (fundo >= de) & (fundo < ate), "creme" if ate < 8 else "rosa", luz)
    volta = np.degrees(np.arctan2(base - YC, D * alto / meia))
    pinta(dentro & (fundo >= 3) & (fundo < 5) & (volta % 3 < 1), "creme", 2.6)
    # figuras reclinadas
    for lado in (-1, 1):
        def p(*pts, s=lado):
            return [(CX - .5 + s * a, base - 1 - c) for a, c in pts]
        pecas = [
            (poligono(p((9, 0), (22, 0), (21, 7), (17, 13), (11, 13))), 5.4),  # tronco e manto
            (traco(p((17, 5), (29, 10)), 4), 5.8), (traco(p((29, 10), (37, 1), (41, 1)), 3), 5.2),
            (traco(p((18, 1), (33, 2), (47, 0)), 3), 4.8),
            (traco(p((12, 11), (8, 16)), 3), 5.8), (traco(p((17, 11), (24, 9), (28, 12)), 2), 5.6),
            (elipse(CX + lado * 15.5, base - 17, 3.3, 3.6), 6),
            (traco(p((45, 1), (52, 4), (60, 1)), 2), 5), (traco(p((50, 2), (54, 7)), 1), 5),
            (traco(p((56, 2), (61, 5)), 1), 5)]
        todas = np.zeros((H, W), bool)
        for forma, _ in pecas:
            todas |= forma
        soma(dentro & np.roll(todas, (1, 1), (0, 1)) & ~todas, -1.8)
        for forma, luz in pecas:
            pinta(forma & dentro, "creme", luz + .8 * ~np.roll(forma, 1, 0) - 1.1 * ~np.roll(forma, -1, 0))
        for x, y, w in ((12, 5, 7), (13, 9, 5), (22, 3, 9)):  # dobras
            ret(CX + lado * x - (w if lado < 0 else 0), base - 1 - y, w, 1, "creme", 3.6)
    # escudo
    pinta(elipse(CX + 1, base - 11, 10, 12) & dentro, "rosa", 2)
    for r, nome, luz in ((9, "creme", 5.8), (7, "creme", 3.2), (6, "azul", 3.4)):
        pinta(elipse(CX, base - 11.5, r, r + 2) & dentro, nome, luz)
    ret(CX - 1, base - 18, 2, 12, "ouro", 6)  # lira
    for x in (-4, 3):
        ret(CX + x, base - 17, 1, 8, "ouro", 6)
    ret(CX - 3, base - 9, 6, 1, "ouro", 6)
    ret(CX - 2, base - 7, 4, 2, "ouro", 5)
    # coroamento no alto do arco
    topo = base - alto
    ret(CX - 7, topo - 2, 14, 3, "creme", 5.4)
    ret(CX - 7, topo - 2, 14, 1, "creme", 6.8)
    pinta(elipse(CX, topo - 5, 4, 4), "creme", 5.6)
    ret(CX - 1, topo - 12, 2, 4, "creme", 6.2)
    for lado in (-1, 1):
        pinta(elipse(CX + lado * 7.5, topo - 3, 3.4, 2), "creme", 5)


def refletores():
    """A luz sobe do pé de cada coluna e enfraquece para o alto."""
    predio = caixa(CX - MEIA - 4, 60, CX + MEIA + 4, CHAO)
    parede_ou_pedra = np.isin(material, [NOMES.index(n) for n in ("rosa", "creme", "pedra")]) & predio
    sobe = np.zeros((H, W), np.float32)

    def foco(cx, pe, alto, largura, forca):
        d = np.maximum(pe - YC, 0)
        abre = largura * (1 + d / alto * .8)
        sobe[:] = np.maximum(sobe, np.where((YC < pe) & (d < alto * 1.6),
                                          forca * np.exp(-(d / alto) ** 1.3) * np.exp(-((XC - cx) / abre) ** 2), 0))
    for a in APOIOS:
        foco(CX + a, CHAO, 28, 7, 2)
        foco(CX + a, TERREO - 8, 25, 6, 1.7)
        foco(CX + a, GALERIA, 12, 6, 1.2)
    for lado in (-1, 1):
        foco(CX + lado * (PORTICO - 5), CHAO, 30, 7, 2)
        for x in (MEIA - 6, PORTICO + 8):
            foco(CX + lado * x, CHAO, 34, 9, 2.1)
            foco(CX + lado * x, TERREO - 5, 26, 8, 1.7)
            foco(CX + lado * x, GALERIA, 14, 8, 1.1)
        foco(CX + lado * ALA, CHAO - 5, 9, 16, 1.1)
    for x in range(-72, 73, 24):
        foco(CX + x, ATICO, 17, 16, 1.5)
    soma(parede_ou_pedra, sobe * 1.2 - 1.15)
    soma(parede_ou_pedra & (material == NOMES.index("rosa")) & (nivel > 1.4), .85)  # a parede é salmão clara
    # as pontas das alas recebem menos luz
    soma(parede_ou_pedra, -.7 * np.clip((LADO - 120) / 40, 0, 1))


# --- Jardim e escadaria --------------------------------------------------------------
def suaviza(q):
    q = np.clip(q, 0, 1)
    return q * q * (3 - 2 * q)


def jardim():
    q = np.clip((YC - CHAO) / (RUA - CHAO), 0, 1)
    abaixo = (YC >= CHAO) & (YC < RUA)
    ret(0, CHAO, W, RUA - CHAO, "folha", 2.6 + (nuvem(14, 5, 31) - .5) * 1.5 + ruido(2, 1, 32) * .8, False)
    # escadas em leque: a borda de fora abre em curva até a rua
    de_fora = 50 + 82 * q ** 1.55
    degraus = abaixo & (LADO < de_fora)
    faixa = np.floor((YC - CHAO) * .8)
    fase = ((YC - CHAO) * .8) % 1
    pinta(degraus, "pedra", 2.5 + 2.4 * (fase < .5) + .3 * (faixa % 2) + 1.1 * np.exp(-((LADO - 62) / 26) ** 2))
    # muro redondo com nicho no meio
    raio = 46
    volta = np.sqrt(np.clip(1 - (D / raio) ** 2, 0, 1))
    pe = CHAO + 21 + 4 * volta
    alto = CHAO + 4 + 2 * volta
    muro = (LADO < raio) & (YC >= alto) & (YC < pe)
    fiada = np.floor((YC - alto) / 4)
    angulo = np.degrees(np.arcsin(np.clip(D / raio, -1, 1)))
    junta = ((YC - alto) % 4 < 1) | ((angulo + fiada % 2 * 5 + 90) % 10 < 1.1)
    luz = 2.6 + 2.6 * volta * np.exp(-((D / 30) ** 2)) * (.55 + .45 * (YC - alto) / 18)
    pinta(muro, "tijolo", luz - 1.1 * junta)
    pinta((LADO < raio) & (YC >= pe) & (YC < RUA + 1), "clara", 5.2 - LADO / 16)
    pinta((LADO < raio) & (YC >= pe - 2) & (YC < pe), "creme", 4.2 - LADO / 30)
    ret(CX - 9, CHAO + 7, 18, 17, "creme", 5.2)
    pinta(arco(CX, CHAO + 9, 12, 15), "ferro", 1.6)
    pinta(arco(CX + 1, CHAO + 10, 10, 14), "tijolo", 2.4 + .16 * (YC - CHAO - 9))
    ret(CX - 10, CHAO + 6, 20, 1, "creme", 6.4)
    # guardas: uma em cima do muro, outra em cada borda de fora
    for i in range(5):
        guarda = (LADO < raio + 1) & (np.floor(YC - alto) == i - 6)
        pinta(guarda, "creme", (6, 3.4, 4.6, 4.6, 5.2)[i] - LADO / 60)
        if i in (2, 3):
            pinta(guarda & (np.floor((angulo + 90) / 2.4) % 2 == 0), "tijolo", 2)
    for lado in (-1, 1):
        for y in range(CHAO, RUA):
            q1 = (y + .5 - CHAO) / (RUA - CHAO)
            x = 50 + 82 * q1 ** 1.55
            larg = max(3, round(82 * 1.55 * q1 ** .55 / (RUA - CHAO)) + 1)
            xa = round(CX + lado * x) - (0 if lado > 0 else larg)
            for k, luz in enumerate((6.2, 5, 2.8, 4.4, 4.4, 4.4, 3, 2, 2)):
                faixa_b = caixa(xa, y - 7 + k, xa + larg, y - 6 + k)
                pinta(faixa_b, "creme", luz)
                if 3 <= k <= 5:
                    pinta(faixa_b & (X % 3 == 0), "tijolo", 1.8)
        for q1 in (0, .36, .7, 1):  # pilares
            x = round(CX + lado * (51 + 82 * q1 ** 1.55))
            y = round(CHAO + (RUA - CHAO) * q1)
            pilar(x, y)
    # muro baixo da frente do jardim, com balaústres
    for lado in (-1, 1):
        a, b = (0, CX - 134) if lado < 0 else (CX + 135, W)
        ret(a, RUA - 6, b - a, 6, "tijolo", 2.5 + .7 * ((X // 7 + Y // 3) % 2))
        ret(a, RUA - 7, b - a, 1, "creme", 5)
        balaustrada(a, b, RUA - 14, 7, "creme", 4)
        for x in range(6, 100, 31):
            pilar(CX + lado * (138 + x), RUA, 15)


def pilar(x, pe, h=11):
    ret(x - 3, pe - h, 7, h, "creme", 4.2)
    ret(x - 3, pe - h, 2, h, "creme", 5.2)
    ret(x + 2, pe - h, 2, h, "creme", 2.8)
    ret(x - 4, pe - h - 1, 9, 2, "creme", 6)
    ret(x - 4, pe - h + 1, 9, 1, "creme", 2.8)


def sebes():
    """Cerca viva florida, plantas pontudas e as duas estátuas de bronze."""
    for lado in (-1, 1):
        for k in range(19):  # no alto do gramado
            tufo(CX + lado * (68 + k * 6), CHAO + 2 + (k % 2), 5, 4, 500 + k + lado, 2.5)
        for k in range(12):  # acompanha a escada
            q1 = .2 + k / 15
            tufo(CX + lado * (62 + 82 * q1 ** 1.55 + 9), CHAO + (RUA - CHAO) * q1 - 6, 5, 4, 540 + k + lado, 2.9)
        for k, (dx, dy, alto) in enumerate(((104, 6, 13), (124, 5, 12), (172, 7, 15), (190, 5, 13), (134, 9, 12))):
            pontuda(CX + lado * dx, CHAO + dy, alto, 60 + k)
        estatua(CX + lado * 152, CHAO + 8, lado)


def tufo(cx, cy, rx, ry, semente, luz=3.0, folha=1, flores=True):
    """Moita de folhinhas: escura embaixo e clara em cima."""
    pinta(elipse(cx, cy, rx + 1, ry + 1), "folha", .6)
    pinta(elipse(cx, cy, rx, ry), "folha", luz - 1.6)
    n = int(rx * ry * 1.4 / folha)
    for k in range(n):
        ang, r = sorte(semente, k, 1) * math.tau, math.sqrt(sorte(semente, k, 2)) * (1.12 if folha > 1 else 1)
        a, b = math.cos(ang) * r, math.sin(ang) * r
        claro = luz - 1.5 * b - .7 * a + (sorte(semente, k, 3) - .5) * 1.6
        ret(round(cx + a * rx) - folha // 2, round(cy + b * ry), 1 + folha, folha, "folha", claro)
    if flores:
        for k in range(int(rx) // 2):
            x, y = round(cx + (sorte(semente, k, 5) - .5) * rx * 1.5), round(cy - sorte(semente, k, 6) * ry * .7)
            ret(x, y, 1, 1, ("tijolo", "ouro", "creme")[(semente + k) % 3], 5.5)


def pontuda(x, pe, alto, semente):
    for k in range(11):
        abre = (k - 5) / 5
        comp = alto * (1 - .25 * abs(abre)) * (.85 + .3 * sorte(semente, k))
        pts = [(x + abre * (1 + 11 * u ** 1.3), pe - comp * (u - .4 * abs(abre) * u ** 3)) for u in (0, .3, .6, .85, 1)]
        pinta(traco(pts[:4], 2), "folha", 2.6 + (k % 2) * 1.2)
        pinta(traco(pts[2:]), "folha", 5 - abs(abre))


def estatua(x, pe, lado):
    """Moça de bronze com um jarro, no pedestal claro."""
    ret(x - 7, pe - 3, 14, 3, "creme", 4.4)
    ret(x - 5, pe - 14, 10, 11, "creme", 5)
    ret(x + 3, pe - 14, 2, 11, "creme", 3)
    ret(x - 3, pe - 11, 5, 6, "creme", 3.8)
    ret(x - 7, pe - 16, 14, 2, "creme", 6.2)
    y = pe - 16

    def p(*pts):
        return [(x + lado * a, y - b) for a, b in pts]
    saia = poligono(p((-4, 0), (4, 0), (3, 9), (2, 13), (-2, 13), (-4, 7)))
    formas = [(saia, 3.4), (poligono(p((-3, 12), (3, 12), (3, 19), (-3, 19))), 3.8),
              (traco(p((-3, 18), (-7, 15), (-3, 12)), 2), 3.6), (traco(p((3, 18), (6, 20), (6, 25)), 2), 4),
              (elipse(x, y - 22.5, 2.6, 3), 4), (elipse(x + lado * 5, y - 27, 3, 3.6), 4.2),
              (caixa(x + lado * 5 - 2, y - 32, x + lado * 5 + 2, y - 31), 5)]
    juntas = np.zeros((H, W), bool)
    for forma, _ in formas:
        juntas |= forma
    volta = juntas.copy()
    for eixo, passo in ((0, 1), (0, -1), (1, 1), (1, -1)):
        volta |= np.roll(juntas, passo, eixo)
    pinta(volta, "ferro", .8)
    for forma, luz in formas:
        pinta(forma, "bronze", luz + 1.6 * (np.roll(forma, 1, 1) == 0) - 1.2 * (np.roll(forma, -1, 1) == 0))
    for a, b, c in ((-2, 1, 9), (0, 2, 10), (2, 1, 8)):
        pinta(caixa(x + a, y - c, x + a + 1, y - b), "bronze", 2.2)


# --- Rua e praça -------------------------------------------------------------------
def rua_e_praca():
    pinta(caixa(0, RUA, W, H), "asfalto", 2.2 + (ruido(3, 1, 41) > .93) * .7, False)
    ret(0, RUA, W, 1, "pedra", 1.6)
    ret(0, PRACA - 3, W, 1, "pedra", 5)
    ret(0, PRACA - 2, W, 1, "pedra", 2.6)
    # ondas: faixas que fogem para a escadaria, com o balanço das pedras portuguesas
    prof = 1 / (YC - OLHO)
    u = D * prof
    longe = 780 * prof
    onda = u * 2.35 + .36 * np.sin(longe * .52) + .5
    clara = np.floor(onda) % 2 == 0
    praca = YC >= PRACA - 1
    pedrinha = np.random.RandomState(51).rand(H, W).astype(np.float32)
    pedrinha = pedrinha[Y, (np.floor(u * 95) % W).astype(int)]
    luz = 3.3 + (pedrinha - .5) * 1.1
    pinta(praca & clara, "clara", luz)
    pinta(praca & ~clara, "escura", luz - .5)


def caixa_de_luz(cx, cy, rx, ry, forca, onde):
    soma(onde, forca * np.exp(-((XC - cx) / rx) ** 2 - ((YC - cy) / ry) ** 2))


# --- Árvores, postes e gente -------------------------------------------------------
def tronco(pts, larg0, larg1, semente):
    """Tronco ou galho: segue os pontos e afina."""
    n = 60
    ks = np.linspace(0, len(pts) - 1, n)
    xs = np.interp(ks, range(len(pts)), [p[0] for p in pts])
    ys = np.interp(ks, range(len(pts)), [p[1] for p in pts])
    for i in range(n):
        r = (larg0 + (larg1 - larg0) * i / (n - 1)) / 2
        m = np.hypot(XC - xs[i], YC - ys[i]) <= max(.8, r)
        lateral = (XC - xs[i]) / max(1, r)
        casca = ((X * 3 + Y // 4 * 5 + semente) % 7 == 0)
        pinta(m, "tronco", 2.4 + lateral * .9 - casca * .8)


def copa(tufos, semente, luz=2.6):
    for k, (x, y, rx, ry) in enumerate(tufos):
        tufo(x, y, rx, ry, semente * 40 + k, luz, 2, False)


def poste(x, pe, topo):
    """Poste de ferro com lanterna, mais perto de quem olha."""
    alto = pe - topo
    ret(x - 2, topo + 20, 4, alto - 20, "ferro", 2.2)
    ret(x - 2, topo + 20, 1, alto - 20, "ferro", 4.6)
    ret(x + 1, topo + 20, 1, alto - 20, "ferro", 1)
    for y, m, h in ((pe - 5, 7, 5), (pe - 16, 5, 11), (pe - 25, 4, 9)):
        ret(x - m, y, 2 * m, h, "ferro", 2.2)
        ret(x - m + 1, y, 2, h, "ferro", 3.8)
        ret(x - m, y, 2 * m, 1, "ferro", 5)
    for y in (topo + 25, topo + 45, topo + 68):
        ret(x - 3, y, 6, 1, "ferro", 4.8)
        ret(x - 3, y + 1, 6, 1, "ferro", 1.4)
    for lado in (-1, 1):  # volutas embaixo da lanterna
        pinta(traco([(x, topo + 30), (x + lado * 6, topo + 26), (x + lado * 6, topo + 22)]), "ferro", 3)
    for k in range(17):
        m = 7 - k // 5
        ret(x - m, topo + 5 + k, 2 * m, 1, "ferro", 1.6)
        ret(x - m + 1, topo + 5 + k, 2 * m - 2, 1, "vidro", 7 if 3 < k < 13 else 5.8)
    acende(caixa(x - 5, topo + 6, x + 5, topo + 19), "#fffbe6", 170)
    ret(x - 9, topo + 4, 18, 1, "ferro", 4.6)
    for k, m in enumerate((8, 6, 4, 2)):
        ret(x - m, topo + 3 - k, 2 * m, 1, "ferro", 2.2)
        ret(x - m, topo + 3 - k, 2, 1, "ferro", 4.4)
    ret(x - 1, topo - 3, 2, 3, "ferro", 4)
    ret(x - 4, topo + 22, 8, 2, "ferro", 2.4)


ROUPAS = {
    "vinho": ("#2a1030", "#54203f", "#8a3a52"), "azul": ("#141b3c", "#24386a", "#4668a0"),
    "verde": ("#10283a", "#1d4c4a", "#3f7f62"), "areia": ("#4a3c52", "#8a7472", "#c8ac8c"),
    "ouro": ("#4c2a34", "#946030", "#d49a44"), "preto": ("#0d0c1e", "#1d1a30", "#3a3450"),
}
PELES = (("#4a2433", "#8a4f3f", "#c98a5e"), ("#331a28", "#633a34", "#9c6446"), ("#5a3038", "#a86a50", "#e2a878"))
gente = []  # (pé, x, imagem), colada no fim: já tem a cor pronta


def pessoa(x, pe, pele, cima, baixo, cabelo="curto", saia=False, vira=0, braco=None):
    """Alguém de costas, com a luz do Teatro nas bordas. A altura vem da distância."""
    k = (pe - OLHO) * 1.1 / 36  # o desenho tem 36 de altura
    w, h = 40, 44
    dados = np.zeros((h, w, 4), np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    c, chao = 20, 42
    xx, yy = (xx + .5 - c) / k, (chao - yy - .5) / k

    def peca(forma, cores):
        """Escura no meio, com fio de luz quente em volta."""
        if min(forma.sum(0).max(), forma.sum(1).max()) < 1:
            return
        dentro = forma & np.roll(forma, 1, 1) & np.roll(forma, -1, 1) & np.roll(forma, 1, 0)
        dados[forma] = rgba(cores[1])
        dados[dentro] = rgba(cores[0])
        quina = forma & ~np.roll(forma, 1, 0) | forma & ~np.roll(forma, 1, 1) & (yy > 8)
        dados[quina] = rgba(cores[2])

    def coxa(x0, y0, r0, x1, y1, r1):
        """Membro arredondado entre dois pontos."""
        ex, ey = x1 - x0, y1 - y0
        q = np.clip(((xx - x0) * ex + (yy - y0) * ey) / (ex * ex + ey * ey), 0, 1)
        return np.hypot(xx - x0 - ex * q, yy - y0 - ey * q) <= r0 + (r1 - r0) * q
    pl, cm, bx, preto = PELES[pele], ROUPAS[cima], ROUPAS[baixo], ROUPAS["preto"]
    for s in (-1, 1):
        peca(coxa(s * 2.2, 17, 2.4, s * 2.5, 2, 1.6), pl if saia else bx)
        peca((np.abs(xx - s * 2.7) < 2) & (yy >= 0) & (yy < 1.8), preto)
    if saia:
        peca((yy > 9) & (yy < 19) & (np.abs(xx) < 3.4 + (19 - yy) * .32), bx)
    for s in (-1, 1):
        if braco == s:  # celular erguido
            peca(coxa(s * 4.6, 26, 1.6, s * 8, 24, 1.4) | coxa(s * 8, 24, 1.4, s * 7, 32, 1.2), pl)
            tela = (np.abs(xx - s * 7) < 1.5) & (yy > 32) & (yy < 37)
            dados[tela] = rgba("#dcecff")
        else:
            peca(coxa(s * 5, 25.5, 1.7, s * 6.2, 15.5, 1.2), pl)
        peca(coxa(s * 4.6, 26, 1.9, s * 5.7, 21.5, 1.8), cm)
    peca((yy > 15) & (yy < 28) & (np.abs(xx) < np.interp(yy, (15, 20, 26, 28), (3.9, 3.7, 5.2, 3))), cm)
    peca((np.abs(xx) < 1.4) & (yy > 26.5) & (yy < 30), pl)
    peca(((xx - vira * .8) / 3.7) ** 2 + ((yy - 32) / 4.1) ** 2 < 1, preto)
    if cabelo == "longo":
        peca((np.abs(xx - vira * .5) < 3.9 - (yy < 24) * 1) & (yy > 22) & (yy < 32), preto)
    elif cabelo == "coque":
        peca(np.hypot(xx, yy - 37) < 2.2, preto)
    elif cabelo == "afro":
        peca(((xx - vira * .8) / 5.4) ** 2 + ((yy - 32.6) / 5) ** 2 < 1, preto)
    else:  # nuca à mostra
        peca((np.abs(xx) < 2) & (yy > 27.6) & (yy < 29.6), pl)
    im = Image.fromarray(dados)
    x0, y0, x1, y1 = im.getbbox()
    gente.append((pe, x, im.crop((x0, y0, x1, y1))))


def povo():
    pessoa(205, 243, 0, "vinho", "vinho", "longo", True, 1)
    pessoa(216, 243, 1, "areia", "azul", "curto", False, -1)
    pessoa(286, 240, 2, "verde", "preto", "coque")
    pessoa(297, 241, 1, "ouro", "azul", "afro", True)
    pessoa(141, 238, 0, "azul", "areia", "curto", False, 0, 1)
    pessoa(351, 246, 0, "areia", "vinho", "longo", True, 0, -1)
    for n, (x, y) in enumerate(((176, 230), (182, 230), (322, 229), (257, 231))):
        pessoa(x, y, n % 3, ("ouro", "verde", "vinho", "azul")[n], ("azul", "areia", "preto", "areia")[n],
               ("curto", "longo", "afro", "coque")[n], n % 2 == 1)


# --- Montagem ----------------------------------------------------------------------
def fundo_de_arvores():
    for lado in (-1, 1):
        for k in range(15):
            x = CX + lado * (163 + k * 6 + sorte(k, lado + 2, 7) * 8)
            y = 176 - 26 * sorte(k, lado + 2, 8) - k * 1.4
            tufo(x, y, 17, 13, 900 + k + lado * 20, 1.9, 2, False)
        for k in range(12):
            tufo(CX + lado * (165 + k * 8), 192, 13, 11, 960 + k + lado * 20, 1.5, 2, False)


def frente():
    """O que emoldura a vista: uma árvore grande à esquerda e galhos à direita, com dois postes."""
    poste(420, 256, 142)
    poste(59, 250, 148)
    tronco([(22, 270), (24, 226), (20, 180), (30, 130), (44, 88)], 21, 9, 1)
    tronco([(21, 170), (4, 130), (-6, 100)], 11, 6, 2)
    tronco([(28, 136), (52, 112), (76, 98)], 7, 3, 3)
    copa([(60, 8, 30, 17), (24, 14, 34, 20), (84, 28, 19, 12), (2, 40, 28, 20), (44, 40, 30, 18), (78, 52, 20, 12),
          (20, 66, 30, 18), (56, 70, 26, 15), (4, 92, 22, 16), (38, 94, 24, 13), (72, 92, 17, 9)], 1)
    tronco([(486, 196), (468, 140), (452, 96)], 14, 5, 4)
    copa([(474, 20, 22, 15), (446, 34, 22, 13), (476, 46, 24, 16), (430, 58, 17, 10), (456, 68, 24, 14),
          (478, 84, 18, 15), (440, 88, 17, 9)], 2)
    # canteiros nas beiras, embaixo
    for k, (x, y, rx, ry) in enumerate(((44, 266, 20, 9), (8, 262, 20, 12), (70, 271, 16, 7), (444, 268, 22, 9),
                                        (474, 262, 18, 13))):
        tufo(x, y, rx, ry, 70 + k, 3, 2)


def luzes():
    """Postes e refletores que somam luz em tudo o que está perto."""
    tudo = np.ones((H, W), bool)
    chao = YC >= RUA
    folhas = material == NOMES.index("folha")
    for x, y, pe in ((59, 161, 250), (420, 155, 256)):
        caixa_de_luz(x, pe, 82, 17, 2.9, chao)
        d = np.hypot((XC - x) / 1.1, YC - y)
        soma(folhas, 3 * np.exp(-(d / 42) ** 2))
        soma(tudo & (material == NOMES.index("tronco")), 2.4 * np.exp(-(d / 46) ** 2))
    caixa_de_luz(CX, RUA + 2, 150, 15, 1.7, chao)
    caixa_de_luz(CX, 262, 90, 22, .8, chao)
    jardim_ = (YC >= CHAO - 25) & (YC < RUA) & (folhas | (material == NOMES.index("bronze")))
    for lado in (-1, 1):
        caixa_de_luz(CX + lado * 150, CHAO + 9, 26, 16, 1.9, jardim_)
        caixa_de_luz(CX + lado * 92, CHAO + 9, 30, 12, 1.1, jardim_)
    soma(folhas & (YC < 125), .35)  # luar


def revela():
    """Nível e material viram cor, em degraus com um pouco de xadrez."""
    trama = BAYER[Y % 4, X % 4] * np.where(liso, .3, .6)
    onde = np.clip(np.round(nivel + trama), 0, 7).astype(int)
    im = CORES[material, onde]
    # halos dos postes e dos refletores, em anéis
    for x, y, raio, forca in ((59, 161, 46, .36), (420, 155, 50, .36)):
        d = np.hypot(XC - x, YC - y) / raio
        anel = np.clip(np.ceil((1 - d) * 5 + BAYER[Y % 4, X % 4] * .5) / 5, 0, 1)[..., None]
        im = im + (np.array(rgba("#ffc873")[:3], np.float32) - im) * forca * anel ** 1.6
    pronta = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).convert("RGBA")
    tampa = np.zeros((H, W), bool)
    for pe, x, figura in sorted(gente, key=lambda g: g[0]):
        sombra = np.asarray(pronta).copy()
        chao = elipse(x + .5, pe + 1.5, figura.width * .62, 2)
        sombra[chao, :3] = (sombra[chao, :3] * .5).astype(np.uint8)
        pronta = Image.fromarray(sombra)
        pronta.alpha_composite(figura, (x - figura.width // 2, pe - figura.height + 1))
        molde = Image.new("L", (W, H))
        molde.paste(figura.getchannel("A"), (x - figura.width // 2, pe - figura.height + 1))
        tampa |= np.asarray(molde) > 0
    brilho[tampa] = 0
    return pronta.convert("RGB")


def halos():
    """Clarão redondo em volta das lanternas, no arquivo de brilho, por baixo do que já está lá."""
    for x, y in ((59, 161), (420, 155)):
        d = np.hypot(XC - x, YC - y)
        vazio = brilho[..., 3] == 0
        for raio, forca in ((24, 26), (16, 48), (10, 80)):
            acende(vazio & (d < raio), "#ffd98c", forca)


def main():
    ceu()
    fundo_de_arvores()
    cupula()
    telhado()
    ala(-1)
    ala(1)
    portico()
    refletores()
    jardim()
    sebes()
    rua_e_praca()
    povo()
    frente()
    luzes()
    SAIDA.mkdir(parents=True, exist_ok=True)
    revela().save(SAIDA / "vista-teatro.png", optimize=True)
    halos()
    Image.fromarray(brilho.astype(np.uint8)).save(SAIDA / "vista-teatro-brilho.png", optimize=True)


if __name__ == "__main__":
    main()
