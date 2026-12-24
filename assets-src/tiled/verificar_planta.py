#!/usr/bin/env python3
"""Confere a planta pelo arquivo pronto (largo.tmj): alcance, passagens e tempos a pé.

Uso: python3 assets-src/tiled/verificar_planta.py [imagem.png]
Com um caminho, também salva a planta desenhada com os nomes.
"""
import heapq
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[2]
mapa = json.loads((RAIZ / "public/assets/maps/largo.tmj").read_text(encoding="utf-8"))
T, W, H = 16, mapa["width"], mapa["height"]
camada = {c["name"]: c for c in mapa["layers"]}
PASSO = 4                       # malha de 4 px
CORPO_L, CORPO_A = 12, 8        # corpo da Del, com os pés no centro da base
TOLERANCIA = 1.5 * T
VELOCIDADE = 80
SEM_ACESSO = {"teatro_porta"}   # a Del não entra no Teatro

solido = [bytearray(W * T) for _ in range(H * T)]
for o in camada["colisao"]["objects"]:
    for y in range(o["y"], o["y"] + o["height"]):
        solido[y][o["x"]:o["x"] + o["width"]] = b"\1" * o["width"]


def cabe(x, y):
    x0, y0 = x - CORPO_L // 2, y - CORPO_A
    if x0 < 0 or y0 < 0 or x0 + CORPO_L > W * T or y > H * T:
        return False
    return not any(any(solido[yy][x0:x0 + CORPO_L]) for yy in range(y0, y))


def caminhos(origem):
    """Distância a pé, em quatro direções, até cada posição alcançável."""
    dist, fila = {origem: 0}, [(0, origem)]
    while fila:
        dd, (x, y) = heapq.heappop(fila)
        if dd > dist[x, y]:
            continue
        for dx, dy in ((PASSO, 0), (-PASSO, 0), (0, PASSO), (0, -PASSO)):
            p = (x + dx, y + dy)
            if p not in dist and livre.get(p):
                dist[p] = dd + PASSO
                heapq.heappush(fila, (dd + PASSO, p))
    return dist


def perto(dist, p):
    c = [(v, k) for k, v in dist.items() if math.dist(k, p) <= TOLERANCIA]
    return min(c) if c else None


livre = {(x, y): cabe(x, y) for y in range(0, H * T + 1, PASSO) for x in range(0, W * T + 1, PASSO)}
pontos = {o["name"]: (o["x"], o["y"]) for o in camada["pontos"]["objects"]}
inicio = tuple(round(v / PASSO) * PASSO for v in pontos["del_inicio"])
assert livre[inicio], "del_inicio está dentro de uma parede"
dist = caminhos(inicio)
falhas = []

print("A partir do começo, a pé:")
for nome, p in pontos.items():
    r = perto(dist, p)
    if r is None and nome not in SEM_ACESSO:
        falhas.append(f"sem acesso: {nome}")
    print(f"  {nome:22}", "sem acesso" if r is None else f"{r[0] / VELOCIDADE:5.1f} s")

rota = ["barraca_momo", "manauara_mesa", "luiz_felipe", "publico", "marcos", "paroquia_porta"]
print("Entre lugares:")
for a, b in zip(rota, rota[1:]):
    da = caminhos(perto(dist, pontos[a])[1])
    print(f"  {a} -> {b}: {perto(da, pontos[b])[0] / VELOCIDADE:.1f} s")
print(f"Distância máxima do começo: {max(dist.values()) / VELOCIDADE:.0f} s")

presos = [p for p, v in livre.items() if v and p not in dist]
if presos:
    falhas.append(f"bolsões presos perto dos blocos {sorted({(x // T, y // T) for x, y in presos})[:20]}")

# Toda passagem tem 2 blocos: cada bloco livre cabe em um quadrado livre de 2 x 2.
b = [[not solido[y * T + 8][x * T + 8] for x in range(W)] for y in range(H)]
ok = set()
for y in range(H - 1):
    for x in range(W - 1):
        q = [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)]
        if all(b[j][i] for i, j in q):
            ok.update(q)
estreitos = [(x, y) for y in range(H) for x in range(W) if b[y][x] and (x, y) not in ok]
if estreitos:
    falhas.append(f"passagens com menos de 2 blocos: {estreitos}")

# A Del nunca chega à borda do mapa.
margem = min(min(x, y - 8, W * T - x, H * T - y) for x, y in dist)
print(f"Menor distância até a borda do mapa: {margem / T:.1f} blocos")
if margem < T:
    falhas.append("a Del chega à borda do mapa")

if len(sys.argv) > 1:
    folha = Image.open(RAIZ / "public/assets/tilesets/blocos.png").convert("RGBA")
    cols = mapa["tilesets"][0]["columns"]
    img = Image.new("RGBA", (W * T, H * T))

    def desenha(nome):
        for i, g in enumerate(camada[nome]["data"]):
            if g:
                sx, sy = (g - 1) % cols * T, (g - 1) // cols * T
                img.alpha_composite(folha.crop((sx, sy, sx + T, sy + T)), (i % W * T, i // W * T))

    desenha("chao")
    desenha("blocos")
    dele = Image.open(RAIZ / "public/assets/sprites/del/del-sheet.png").convert("RGBA").crop((0, 0, 32, 56))
    x, y = pontos["del_inicio"]
    frente = [(o["properties"][0]["value"], o) for o in camada["objetos"]["objects"]] + [(y, None)]
    for _, o in sorted(frente, key=lambda f: f[0]):
        if o is None:
            img.alpha_composite(dele, (round(x) - 16, round(y) - 55))
            continue
        sx, sy = (o["gid"] - 1) % cols * T, (o["gid"] - 1) // cols * T
        img.alpha_composite(folha.crop((sx, sy, sx + T, sy + T)), (o["x"], o["y"] - T))
    lapis = ImageDraw.Draw(img)
    x, y = pontos["carro_parada"]  # carro de 2 x 5 blocos, só na imagem
    lapis.rounded_rectangle((x - 16, y - 80, x + 16, y), 8, fill="#cfd3da")
    lapis.rectangle((x - 12, y - 62, x + 12, y - 50), fill="#181b2c")
    lapis.rectangle((x - 12, y - 24, x + 12, y - 14), fill="#181b2c")
    for nome in set(pontos) - {"del_inicio", "carro_parada", "palco", "publico", "monumento",
                               "teatro_porta", "paroquia_porta"}:
        x, y = pontos[nome]
        lapis.ellipse((x - 9, y - 20, x + 9, y - 2), fill="#ff8a3d", outline="#fff1d0", width=2)
    fonte = ImageFont.truetype("DejaVuSans-Bold.ttf", 30)
    for o in camada["rotulos"]["objects"]:
        meia = lapis.textlength(o["name"], font=fonte) / 2 + 12
        x, y = min(max(o["x"], meia), W * T - meia), o["y"]
        lapis.rounded_rectangle((x - meia, y - 21, x + meia, y + 21), 8, fill="#0f1833")
        lapis.text((x, y), o["name"], font=fonte, fill="#fff1d0", anchor="mm")
    lapis.text((W * T - 12, H * T - 10), "Medidas: © colaboradores do OpenStreetMap (ODbL)",
               font=ImageFont.truetype("DejaVuSans.ttf", 20), fill="#fff1d0", anchor="rs")
    img.convert("RGB").save(sys.argv[1])

print("\n".join(["FALHAS:"] + falhas) if falhas else "Tudo certo.")
sys.exit(bool(falhas))
