#!/usr/bin/env python3
"""Gera a planta em blocos do Largo: largo.tmj e blocos.png. Precisa de Pillow.

Uso: python3 assets-src/tiled/gerar_planta.py
As posições ficam em largo_dados.py. A saída é sempre idêntica.
"""
import json
import math
from contextlib import contextmanager
from pathlib import Path

from PIL import Image

import largo_dados as d

T = 16
RAIZ = Path(__file__).resolve().parents[2]
GX0, GY0, GX1, GY1 = d.RECORTE
W, H = GX1 - GX0, GY1 - GY0
COLUNAS = 16

# Paleta noturna, próxima de ASSET_CATALOG.md
COR = dict(
    rua="#262b40", rua2="#2c3249", calcada="#4b4f66", calcada2="#434760",
    pedra="#6d7186", pedra2="#646879", terraco="#565161", terraco2="#4e4959",
    onda_clara="#c9c3b4", onda_escura="#3a4059", borda="#8f8c8c", borda2="#7d7b80",
    jardim="#2c6a45", jardim2="#3d8152", lote="#1a2140", lote2="#1d2546",
    copa="#1f4a3d", copa2="#2a6350", tronco="#5a4238", muro="#8a4b52", muro_topo="#ecdcb8",
    poste="#12182c", luz="#ffc766", banco="#a7a49c", lixeira="#3f9a57",
    quiosque="#1d5a48", quiosque2="#174637", telha="#8a4438", bola="#a9adb8",
    grade="#d4d8e0", madeira="#8a5a38", branco="#f2ede2", palco="#d9547e",
    cupula="#d5a93f", cupula2="#4c8f62", teatro="#c4717a", creme="#ecdcb8",
    telhado_teatro="#5b3342", igreja="#8d909a", igreja2="#b1b3b8", telhado_igreja="#5a6070",
    escuro="#181b2c", carro="#cfd3da",
)


def rgb(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def tom(c, f):
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(v * f))) for v in rgb(c))


class Tileset:
    """Cria cada bloco na primeira vez em que é usado."""

    def __init__(self):
        self.ids, self.imgs = {}, []

    def get(self, forma, *args):
        k = (forma, args)
        if k not in self.ids:
            im = Image.new("RGBA", (T, T), (0, 0, 0, 0))
            px = im.load()
            FORMAS[forma](lambda x0, y0, x1, y1, c: [
                px.__setitem__((x, y), rgb(c) + (255,)) for y in range(y0, y1) for x in range(x0, x1)
            ], *args)
            self.imgs.append(im)
            self.ids[k] = len(self.imgs)
        return self.ids[k]


def f_liso(r, c):
    r(0, 0, 16, 16, c)


def f_piso(r, c, c2):
    r(0, 0, 16, 16, c)
    r(0, 0, 16, 1, c2)
    r(0, 0, 1, 16, c2)


def f_onda(r, i, j):
    """Pedaço (i, j) de uma onda de 2 x 3 blocos, faixas correndo na direção do Teatro."""
    for y in range(T):
        for x in range(T):
            f = (i * T + x + 7 * math.sin(2 * math.pi * (j * T + y) / 48)) % 32
            r(x, y, x + 1, y + 1, COR["onda_escura"] if f < 16 else COR["onda_clara"])


def f_faixa(r):
    r(0, 0, 16, 16, COR["rua"])
    r(0, 0, 8, 16, COR["branco"])


def f_degrau(r):
    r(0, 0, 16, 16, COR["calcada"])
    for y in range(0, 16, 4):
        r(0, y, 16, y + 1, COR["creme"])


def f_janela(r, parede, moldura, luz):
    r(0, 0, 16, 16, parede)
    r(3, 1, 13, 16, moldura)
    r(5, 3, 11, 15, luz)


def f_porta(r, parede, moldura, topo):
    r(0, 0, 16, 16, parede)
    r(1, 1 if topo else 0, 15, 16, moldura)
    r(3, 3 if topo else 0, 13, 16, COR["escuro"])


def f_coluna(r, a, b):
    r(0, 0, 16, 16, a)
    r(5, 0, 11, 16, b)


def f_telhado(r, c):
    r(0, 0, 16, 16, c)
    r(0, 7, 16, 8, tom(c, .85))
    r(0, 15, 16, 16, tom(c, .85))


def f_muro(r):
    r(0, 0, 16, 16, COR["muro"])
    r(0, 0, 16, 5, COR["muro_topo"])
    for x in range(2, 16, 5):
        r(x, 5, x + 2, 11, COR["teatro"])


def f_tronco(r):
    r(4, 0, 12, 16, COR["tronco"])


def f_copa(r, claro):
    c, c2 = (COR["copa2"], COR["copa"]) if claro else (COR["copa"], COR["copa2"])
    r(0, 0, 16, 16, c)
    r(3, 4, 6, 6, c2)
    r(10, 10, 13, 12, c2)


def f_poste(r):
    r(6, 0, 10, 16, COR["poste"])


def f_lampada(r):
    r(6, 8, 10, 16, COR["poste"])
    r(3, 1, 13, 9, COR["luz"])


def f_banco(r):
    r(0, 5, 16, 11, COR["banco"])
    r(2, 11, 5, 15, tom(COR["banco"], .6))
    r(11, 11, 14, 15, tom(COR["banco"], .6))


def f_lixeira(r):
    r(3, 2, 13, 15, COR["lixeira"])
    r(3, 2, 13, 5, tom(COR["lixeira"], .7))


def f_bola(r):
    r(4, 4, 12, 13, COR["bola"])
    r(3, 6, 13, 11, COR["bola"])
    r(2, 13, 14, 16, tom(COR["bola"], .6))


def f_grade(r):
    r(0, 3, 16, 5, COR["grade"])
    r(0, 13, 16, 15, COR["grade"])
    for x in range(1, 16, 4):
        r(x, 3, x + 1, 15, COR["grade"])


def f_mesa(r):
    r(1, 2, 15, 13, COR["madeira"])
    r(3, 13, 5, 16, tom(COR["madeira"], .6))
    r(11, 13, 13, 16, tom(COR["madeira"], .6))


def f_cadeira(r):
    r(4, 2, 12, 14, tom(COR["madeira"], .75))


def f_listras(r, a, b):
    r(0, 0, 8, 16, a)
    r(8, 0, 16, 16, b)


def f_planta(r):
    r(1, 5, 15, 15, COR["jardim2"])
    r(4, 2, 12, 8, COR["jardim"])


def f_porta_fechada(r):
    r(0, 0, 16, 16, COR["quiosque"])
    for y in range(2, 16, 4):
        r(0, y, 16, y + 1, COR["quiosque2"])


def f_mureta(r, c, c2):
    r(0, 0, 16, 16, c)
    r(0, 12, 16, 16, c2)


FORMAS = {k[2:]: v for k, v in list(globals().items()) if k.startswith("f_")}


class Mapa:
    def __init__(self):
        self.ts = Tileset()
        self.camadas = {n: [[0] * W for _ in range(H)] for n in ("chao", "blocos")}
        self.objetos = []  # (base, {(gx, gy): bloco}); a base é a linha do chão em que ele encosta
        self.solido = [[True] * W for _ in range(H)]

    def celulas(self, ret):
        x0, y0, x1, y1 = ret
        for gy in range(max(y0, GY0), min(y1, GY1)):
            for gx in range(max(x0, GX0), min(x1, GX1)):
                yield gx, gy

    def poe(self, camada, gx, gy, *bloco):
        if GX0 <= gx < GX1 and GY0 <= gy < GY1:
            self.camadas[camada][gy - GY0][gx - GX0] = self.ts.get(*bloco)

    @contextmanager
    def objeto(self, base):
        """O que for pintado aqui dentro vira um objeto: cobre a Del só quando ela está atrás dele."""
        chao, self.camadas["blocos"] = self.camadas["blocos"], [[0] * W for _ in range(H)]
        yield
        grade, self.camadas["blocos"] = self.camadas["blocos"], chao
        self.objetos.append((base, {(x, y): b for y, linha in enumerate(grade) for x, b in enumerate(linha) if b}))

    def pinta(self, camada, ret, *bloco):
        for gx, gy in self.celulas(ret):
            self.poe(camada, gx, gy, *bloco)

    def trava(self, ret, valor=True):
        for gx, gy in self.celulas(ret):
            self.solido[gy - GY0][gx - GX0] = valor


def chao(m):
    m.pinta("chao", d.RECORTE, "piso", COR["lote"], COR["lote2"])
    for tipo, ret, _ in d.CHAO:
        bloco = ("faixa",) if tipo == "faixa" else ("piso", COR[tipo], COR[tipo + "2"])
        m.pinta("chao", ret, *bloco)
        m.trava(ret, False)
    # calçada do lado do Teatro, com a borda inclinada
    b = d.BORDA_CALCADA_TEATRO
    for gx, gy in m.celulas((-42, -30, -30, 44)):
        for (xa, ya), (xb, yb) in zip(b, b[1:]):
            if ya <= gy < yb and gx >= xa + (xb - xa) * (gy - ya) / (yb - ya):
                m.poe("chao", gx, gy, "piso", COR["calcada"], COR["calcada2"])
    p = d.PRACA
    (cx, cy), (a, bb), n = p["centro"], p["raio"], p["expoente"]
    mx, my = d.PISO_MONUMENTO["centro"]
    for gx, gy in m.celulas((-42, 45, 32, 112)):
        x, y = gx + .5, gy + .5
        dentro = abs((x - cx) / a) ** n + abs((y - cy) / bb) ** n
        fora = abs((x - cx) / (a + p["borda"])) ** n + abs((y - cy) / (bb + p["borda"])) ** n
        if fora <= 1:
            m.trava((gx, gy, gx + 1, gy + 1), False)
            m.poe("chao", gx, gy, "piso", COR["borda"], COR["borda2"])
        if dentro <= 1:
            m.poe("chao", gx, gy, "onda", (gx - GX0) % 2, (gy - GY0) % 3)
        if math.hypot(x - mx, y - my) <= d.PISO_MONUMENTO["raio"]:
            m.poe("chao", gx, gy, "piso", COR["borda"], COR["borda2"])
    m.pinta("chao", d.AREA_PUBLICO, "piso", "#5a4a6b", "#524362")


def predio(m, ret, altura, cor, moldura, telhado):
    """Telhado em cima e faixa de fachada embaixo, virada para o jogador."""
    x0, y0, x1, y1 = ret
    m.trava(ret)
    m.pinta("blocos", ret, "telhado", telhado)
    if not altura:  # a frente dá para cima: só telhado, com a beirada na cor da casa
        m.pinta("blocos", (x0, y0, x1, y0 + 1), "mureta", cor, moldura)
        return
    topo = y1 - altura
    m.pinta("blocos", (x0, topo, x1, y1), "liso", cor)
    m.pinta("blocos", (x0, topo, x1, topo + 1), "mureta", moldura, tom(moldura, .7))
    for i, gx in enumerate(range(x1 - 2, x0, -3)):
        m.poe("blocos", gx, y1 - 3, "porta", cor, moldura, 1)
        m.pinta("blocos", (gx, y1 - 2, gx + 1, y1), "porta", cor, moldura, 0)
        if altura >= 7:
            m.pinta("blocos", (gx, y1 - 6, gx + 1, y1 - 4), "janela", cor, moldura,
                    COR["luz"] if i % 2 == 0 else "#40507a")


def paroquia(m):
    x0, y0, x1, y1 = d.PAROQUIA["lote"]
    topo = y1 - d.PAROQUIA["fachada"]
    m.trava(d.PAROQUIA["lote"])
    m.pinta("blocos", (x0, y0, x1, topo), "telhado", COR["telhado_igreja"])
    m.pinta("blocos", (x0, topo, x1, y1), "liso", COR["igreja"])
    m.pinta("blocos", (x0, topo, x1, topo + 1), "mureta", COR["igreja2"], tom(COR["igreja2"], .7))
    for gx in (54, 55, 58, 59, 62, 63):
        m.poe("blocos", gx, y1 - 4, "porta", COR["igreja"], COR["igreja2"], 1)
        m.pinta("blocos", (gx, y1 - 3, gx + 1, y1), "porta", COR["igreja"], COR["igreja2"], 0)
    m.pinta("blocos", (58, y1 - 7, 60, y1 - 5), "janela", COR["igreja"], COR["igreja2"], COR["luz"])
    # torre à direita do frontão, como na foto da fachada
    m.pinta("blocos", (62, topo - 5, 66, topo), "liso", COR["igreja2"])
    m.pinta("blocos", (63, topo - 3, 65, topo - 1), "janela", COR["igreja2"], COR["igreja"], COR["luz"])
    m.pinta("blocos", d.PAROQUIA["porta_rua"], "degrau")


def teatro(m):
    x0, y0, x1, y1 = d.TEATRO["corpo"]
    m.trava((x0, y0, x1, y1))
    m.pinta("blocos", (x0, y0, x1, y1), "telhado", COR["telhado_teatro"])
    (cx, cy), raio = d.TEATRO["cupula"]
    for gx, gy in m.celulas((cx - raio, cy - raio, cx + raio, cy + raio)):
        r = math.hypot(gx + .5 - cx, gy + .5 - cy)
        if r <= raio:
            m.poe("blocos", gx, gy, "liso", COR["cupula2"] if 5.5 < r <= 7 else COR["cupula"])
    # alas da fachada
    m.pinta("blocos", (x0, y1 - 11, x1, y1), "liso", COR["teatro"])
    m.pinta("blocos", (x0, y1 - 11, x1, y1 - 10), "mureta", COR["creme"], COR["teatro"])
    for gx in (-11, 12, 17, -9):
        for base in (y1 - 3, y1 - 7):
            m.pinta("blocos", (gx, base, gx + 1, base + 2), "janela", COR["teatro"], COR["creme"], COR["luz"])
    # pórtico: frontão, dois andares de colunas e arcos no térreo
    px0, py0, px1, py1 = d.TEATRO["portico"]
    m.trava((px0, y1, px1, py1))
    m.pinta("blocos", (px0, py0, px1, py1), "liso", COR["teatro"])
    for i in range(4):  # frontão curvo
        m.pinta("blocos", (px0, py0 + i, px1, py0 + i + 1), "telhado", COR["telhado_teatro"])
        recuo = (5, 3, 1, 0)[i]
        m.pinta("blocos", (px0 + recuo, py0 + i, px1 - recuo, py0 + i + 1), "liso", COR["creme"])
        if i:
            m.pinta("blocos", (px0 + recuo + 2, py0 + i, px1 - recuo - 2, py0 + i + 1), "liso", COR["teatro"])
    for y in (py0 + 4, py0 + 8, py0 + 14):
        m.pinta("blocos", (px0, y, px1, y + 1), "liso", COR["creme"])
    for a, b in ((py0 + 5, py0 + 8), (py0 + 9, py0 + 14)):
        for gx in range(px0, px1):
            par = (gx - px0) % 2 == 0
            m.pinta("blocos", (gx, a, gx + 1, b), *(("coluna", tom(COR["teatro"], .6), COR["creme"])
                                                          if par else ("liso", tom(COR["teatro"], .6))))
    for gx in range(px0 + 1, px1 - 1, 3):  # cinco arcos do térreo
        m.poe("blocos", gx, py1 - 4, "porta", COR["teatro"], COR["creme"], 1)
        m.poe("blocos", gx + 1, py1 - 4, "porta", COR["teatro"], COR["creme"], 1)
        m.pinta("blocos", (gx, py1 - 3, gx + 2, py1), "porta", COR["teatro"], COR["creme"], 0)
    # grade na frente da porta: a Del não entra
    m.pinta("blocos", (px0, py1, px1, py1 + 1), "grade")
    m.trava((px0, py1, px1, py1 + 1))


def terraco(m):
    for ret in d.JARDINS:
        m.trava(ret)
        m.pinta("blocos", ret, "piso", COR["jardim"], COR["jardim2"])
    for ret in d.ESCADAS:
        m.pinta("chao", ret, "degrau")
    for ret, _ in d.MUROS:
        m.trava(ret)
        m.pinta("blocos", ret, "muro")
    m.pinta("blocos", (0, 36, 6, 43), "piso", COR["terraco"], COR["terraco2"])


def coisa(m, gx, gy, *bloco):
    with m.objeto(gy + 1):
        m.poe("blocos", gx, gy, *bloco)
    m.trava((gx, gy, gx + 1, gy + 1))


def objetos(m):
    for gx, gy in d.BANCOS_OSM:
        coisa(m, gx, gy, "banco")
    for gx, gy in d.PLANTAS:
        coisa(m, gx, gy, "planta")
    for ret, _ in d.VERDES:
        m.trava(ret)
        for gx, gy in m.celulas(ret):
            m.poe("blocos", gx, gy, "copa", (gx * 3 + gy * 5) % 7 < 3)
    for gx, gy in d.LIXEIRAS_OSM:
        coisa(m, gx, gy, "lixeira")
    for (gx, gy), (px, py), n, _ in d.BOLAS:
        for i in range(n):
            coisa(m, gx + px * i, gy + py * i, "bola")
    for ret, _ in d.GRADES:
        m.trava(ret)
        m.pinta("blocos", ret, "grade")
    for ret, _ in d.QUIOSQUES:
        x0, y0, x1, y1 = ret
        m.trava(ret)
        with m.objeto(y1):
            m.pinta("blocos", (x0, min(y0, y1 - 3), x1, y1), "telhado", COR["telha"])
            m.pinta("blocos", (x0, y1 - 2, x1, y1), "porta_fechada")
            m.pinta("blocos", (x0, y1 - 5, x1, y1 - 3), "telhado", COR["telha"])
    for gx, gy in d.MESAS_TAMBAQUI:
        m.trava((gx, gy, gx + 2, gy + 1))
        with m.objeto(gy + 1):
            m.pinta("blocos", (gx, gy, gx + 2, gy + 1), "mesa")
            m.pinta("blocos", (gx - 1, gy - 3, gx + 3, gy - 1), "mureta", COR["branco"], "#c9c3b4")
    for gx, gy in d.POSTES_OSM:
        m.trava((gx, gy, gx + 1, gy + 1))
        with m.objeto(gy + 1):
            m.pinta("blocos", (gx, gy - 3, gx + 1, gy + 1), "poste")
            m.poe("blocos", gx, gy - 4, "lampada")
    for gx, gy, tam in sorted(d.ARVORES_OSM, key=lambda a: a[1]):
        m.trava((gx, gy, gx + 1, gy + 1))
        larg, alt = (5, 4) if tam == 1 else (7, 5)
        topo, esq = gy - 1 - alt, gx - larg // 2
        with m.objeto(gy + 1):
            m.pinta("blocos", (gx, gy - 1, gx + 1, gy + 1), "tronco")
            for j in range(alt):
                recuo = 1 if j in (0, alt - 1) else 0
                for i in range(recuo, larg - recuo):
                    m.poe("blocos", esq + i, topo + j, "copa", j < 2)


def lugares(m):
    x0, y0, x1, y1 = d.PALCO
    m.trava(d.PALCO)
    with m.objeto(y1):
        m.pinta("blocos", (x0, y0, x1, y1 - 1), "liso", COR["madeira"])
        m.pinta("blocos", (x0, y1 - 1, x1, y1), "mureta", COR["escuro"], COR["palco"])
        m.pinta("blocos", (x0, y0, x1, y0 + 1), "liso", tom(COR["palco"], .5))
        m.pinta("blocos", (x0, y0 - 2, x1, y0), "listras", COR["palco"], tom(COR["palco"], .7))
    for nome, ret in d.BARRACAS.items():
        x0, y0, x1, y1 = ret
        a = COR["luz"] if nome == "barraca_boa" else COR["palco"]
        m.trava(ret)
        with m.objeto(y1):
            m.pinta("blocos", (x0, y0 - 1, x1, y0 + 1), "liso", "#3b2f45")
            m.pinta("blocos", (x0, y1 - 1, x1, y1), "mureta", COR["madeira"], a)
            m.pinta("blocos", (x0, y0 - 3, x1, y0 - 1), "listras", a, COR["branco"])
    x0, y0, x1, y1 = d.MESA_AMIGOS
    m.trava(d.MESA_AMIGOS)
    with m.objeto(y1):
        m.pinta("blocos", d.MESA_AMIGOS, "cadeira")
        m.pinta("blocos", (x0 + 1, y0, x1 - 1, y1), "mesa")
    # monumento: degraus, tanque e coluna
    m.trava(d.MONUMENTO)
    x0, y0, x1, y1 = d.MONUMENTO
    with m.objeto(y1):
        m.pinta("blocos", d.MONUMENTO, "degrau")
        m.pinta("blocos", (x0 + 2, y0 + 2, x1 - 2, y1 - 2), "liso", COR["igreja2"])
        m.pinta("blocos", (x0 + 3, y0, x1 - 3, y1 - 3), "coluna", COR["igreja"], COR["creme"])
        m.pinta("blocos", (x0 + 3, y0 - 5, x1 - 3, y0), "coluna", COR["igreja"], COR["creme"])
        m.pinta("blocos", (x0 + 4, y0 - 8, x1 - 4, y0 - 5), "liso", "#4d6b66")


def fecha_fora(m):
    """Trava o chão que a Del não alcança: além das grades que fecham as ruas."""
    gx, gy = d.PONTOS["del_inicio"]
    fila = [(gx - GX0, gy - GY0)]
    vistos = set(fila)
    while fila:
        x, y = fila.pop()
        for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if p not in vistos and 0 <= p[0] < W and 0 <= p[1] < H and not m.solido[p[1]][p[0]]:
                vistos.add(p)
                fila.append(p)
    m.solido = [[(x, y) not in vistos for x in range(W)] for y in range(H)]


def fecha_lotes(m):
    """Terreno sem acesso não pode parecer chão: vira telhado, com mureta onde encosta no passeio."""
    lote = m.ts.get("piso", COR["lote"], COR["lote2"])
    for y in range(H):
        for x in range(W):
            if m.camadas["chao"][y][x] != lote or m.camadas["blocos"][y][x]:
                continue
            vizinhos = ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
            encosta = any(0 <= a < W and 0 <= b < H and not m.solido[b][a] for a, b in vizinhos)
            bloco = ("mureta", COR["borda2"], COR["borda"]) if encosta else ("telhado", COR["lote2"])
            m.poe("blocos", x + GX0, y + GY0, *bloco)


def retangulos(solido):
    """Junta os blocos sólidos no menor número prático de retângulos."""
    livre = [linha[:] for linha in solido]
    saida = []
    for y in range(H):
        for x in range(W):
            if not livre[y][x]:
                continue
            x1 = x
            while x1 < W and livre[y][x1]:
                x1 += 1
            y1 = y + 1
            while y1 < H and all(livre[y1][x:x1]):
                y1 += 1
            for yy in range(y, y1):
                livre[yy][x:x1] = [False] * (x1 - x)
            saida.append((x, y, x1 - x, y1 - y))
    return saida


def objeto(i, nome, x, y, w=0, h=0, ponto=False):
    o = dict(id=i, name=nome, type="", x=x, y=y, width=w, height=h, rotation=0, visible=True)
    return {**o, "point": True} if ponto else o


def construir():
    m = Mapa()
    chao(m)
    terraco(m)
    for ret, altura, cor, moldura, telhado, _ in d.PREDIOS.values():
        predio(m, ret, altura, cor, moldura, telhado)
    teatro(m)
    paroquia(m)
    objetos(m)
    lugares(m)
    fecha_fora(m)
    fecha_lotes(m)
    return m


def salvar(m):
    n = len(m.ts.imgs)
    linhas = -(-n // COLUNAS)
    folha = Image.new("RGBA", (COLUNAS * T, linhas * T), (0, 0, 0, 0))
    for i, im in enumerate(m.ts.imgs):
        folha.paste(im, (i % COLUNAS * T, i // COLUNAS * T))
    (RAIZ / "public/assets/tilesets").mkdir(parents=True, exist_ok=True)
    (RAIZ / "public/assets/maps").mkdir(parents=True, exist_ok=True)
    folha.save(RAIZ / "public/assets/tilesets/blocos.png")

    ident = iter(range(1, 100000))
    px = lambda g, o: round((g - o) * T, 2)
    objetos = [dict(id=next(ident), name="", type="", gid=b, x=x * T, y=(y + 1) * T, width=T, height=T, rotation=0,
                    visible=True, properties=[dict(name="base", type="int", value=(base - GY0) * T)])
               for base, blocos in m.objetos for (x, y), b in blocos.items()]
    grupos = {
        "objetos": objetos,
        "colisao": [objeto(next(ident), "", x * T, y * T, w * T, h * T) for x, y, w, h in retangulos(m.solido)],
        "pontos": [objeto(next(ident), k, px(x, GX0), px(y, GY0), ponto=True) for k, (x, y) in d.PONTOS.items()],
        "rotulos": [objeto(next(ident), k, px(x, GX0), px(y, GY0), ponto=True) for k, (x, y) in d.ROTULOS.items()],
    }
    camadas = [dict(id=i, name=nome, type="tilelayer", x=0, y=0, width=W, height=H, opacity=1, visible=True,
                    data=[t for linha in grade for t in linha])
               for i, (nome, grade) in enumerate(m.camadas.items(), 1)]
    camadas += [dict(id=i, name=nome, type="objectgroup", x=0, y=0, opacity=1, visible=True,
                     draworder="topdown", objects=objs) for i, (nome, objs) in enumerate(grupos.items(), len(camadas) + 1)]
    mapa = dict(type="map", version="1.10", tiledversion="1.10.2", orientation="orthogonal",
                renderorder="right-down", infinite=False, compressionlevel=-1, width=W, height=H,
                tilewidth=T, tileheight=T, nextlayerid=7, nextobjectid=next(ident), layers=camadas,
                tilesets=[dict(firstgid=1, name="blocos", image="../tilesets/blocos.png",
                               imagewidth=folha.width, imageheight=folha.height, tilewidth=T, tileheight=T,
                               margin=0, spacing=0, columns=COLUNAS, tilecount=COLUNAS * linhas)])
    (RAIZ / "public/assets/maps/largo.tmj").write_text(
        json.dumps(mapa, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"mapa {W} x {H} blocos, {n} desenhos, {len(grupos['colisao'])} retângulos de colisão")


if __name__ == "__main__":
    salvar(construir())
