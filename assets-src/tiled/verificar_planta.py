#!/usr/bin/env python3
"""Confere a planta pelos arquivos prontos: alcance, passagens e tempos a pé.

Uso: python3 assets-src/tiled/verificar_planta.py [imagem.png]
Com um caminho, também salva o mapa inteiro montado, com a Del no ponto de partida.
"""
import heapq
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageChops

RAIZ = Path(__file__).resolve().parents[2]
mapa = json.loads((RAIZ / "public/assets/maps/largo.tmj").read_text(encoding="utf-8"))
T, W, H = 16, mapa["width"], mapa["height"]
camada = {c["name"]: c for c in mapa["layers"]}
PASSO = 4                       # malha de 4 px
CORPO_L, CORPO_A = 12, 8        # corpo da Del, com os pés no centro da base
TOLERANCIA = 1.5 * T
VELOCIDADE = 80
# a Del não entra no Teatro nem sobe no palco
SEM_ACESSO = {"teatro_porta", "palco_ordem", "banda_vocalista", "banda_baterista", "banda_guitarra", "banda_baixo"}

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

# Imagens e camadas batem entre si.
MAPAS = RAIZ / "public/assets/maps"
fundo, folha, luz = (Image.open(MAPAS / f"largo-{n}.png") for n in ("fundo", "objetos", "luz"))
quadros = json.loads((MAPAS / "largo-objetos.json").read_text(encoding="utf-8"))["frames"]
if fundo.size != (W * T, H * T) or luz.size != (W * T // 8, H * T // 8):
    falhas.append(f"tamanho das imagens: fundo {fundo.size}, luz {luz.size}")
if set(camada) != {"objetos", "colisao", "pontos", "rotulos", "vistas", "figurantes"} or mapa["tilesets"]:
    falhas.append(f"camadas fora do contrato: {sorted(camada)}")
for o in camada["objetos"]["objects"]:
    q = quadros.get(o["name"], {}).get("frame")
    if not q or (q["w"], q["h"]) != (o["width"], o["height"]):
        falhas.append(f"objeto sem quadro no atlas: {o['name']}")

if len(sys.argv) > 1:
    img, folha = fundo.convert("RGBA"), folha.convert("RGBA")
    dele = Image.open(RAIZ / "public/assets/sprites/del/del-sheet.png").convert("RGBA").crop((0, 0, 32, 56))
    x, y = pontos["del_inicio"]
    tinta = luz.convert("RGB").getpixel((int(x) // 8, int(y) // 8))
    clara = ImageChops.multiply(dele.convert("RGB"), Image.new("RGB", dele.size, tinta)).convert("RGBA")
    clara.putalpha(dele.getchannel("A"))
    itens = [(o["properties"][0]["value"], folha.crop((q["x"], q["y"], q["x"] + q["w"], q["y"] + q["h"])), o["x"], o["y"])
             for o in camada["objetos"]["objects"] for q in [quadros[o["name"]]["frame"]]]
    itens.append((y, clara, round(x) - 16, round(y) - 55))
    for _, im, x, y in sorted(itens, key=lambda i: i[0]):
        # peças da borda podem passar do mapa
        x0, y0 = max(0, -x), max(0, -y)
        img.alpha_composite(im, (x + x0, y + y0), (x0, y0, min(im.width, W * T - x), min(im.height, H * T - y)))
    img.convert("RGB").save(sys.argv[1])

print("\n".join(["FALHAS:"] + falhas) if falhas else "Tudo certo.")
sys.exit(bool(falhas))
