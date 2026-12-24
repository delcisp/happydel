#!/usr/bin/env python3
"""Compõe as telas de amostra a partir das posições de largo_dados.py. Precisa de Pillow.

Uso: python3 assets-src/tilesets/arte/amostra.py PASTA_DE_SAIDA
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "tiled"))

import barracas  # noqa: E402
import casario  # noqa: E402
import largo_dados as d  # noqa: E402
import luz  # noqa: E402
import pisos  # noqa: E402
import praca  # noqa: E402
from base import T, Peca, Tela, rgba  # noqa: E402

W, H = 480, 270
SOMBRA = rgba("#1b1a45", 105)


def tipo_do_chao(gx, gy):
    """Piso no ponto em metros, com a oval da praça e o círculo do monumento sem dentes."""
    mx, my = d.PISO_MONUMENTO["centro"]
    if math.hypot(gx - mx, gy - my) <= d.PISO_MONUMENTO["raio"]:
        return "borda"
    (cx, cy), (a, b), n = d.PRACA["centro"], d.PRACA["raio"], d.PRACA["expoente"]
    if abs((gx - cx) / a) ** n + abs((gy - cy) / b) ** n <= 1:
        return "onda"
    a, b = a + d.PRACA["borda"], b + d.PRACA["borda"]
    if abs((gx - cx) / a) ** n + abs((gy - cy) / b) ** n <= 1:
        return "borda"
    tipo = "rua"
    for nome, (x0, y0, x1, y1), _ in d.CHAO:
        if x0 <= gx < x1 and y0 <= gy < y1:
            tipo = nome
    return tipo


def chao(gx0, gy0):
    tiles = {k: im.load() for k, im in pisos.tiles().items()}
    im = Image.new("RGBA", (W, H))
    px = im.load()
    tipos = [[tipo_do_chao(gx0 + (x + .5) / T, gy0 + (y + .5) / T) for x in range(-3, W + 3)] for y in range(-6, H + 6)]
    for y in range(H):
        for x in range(W):
            tipo = tipos[y + 6][x + 3]
            px[x, y] = tiles[pisos.chave(tipo, gx0 + x // T, gy0 + y // T)][x % T, y % T]

            def perto(dx, dy):
                return tipos[y + 6 + dy][x + 3 + dx]
            if tipo == "rua":  # sombra do meio-fio
                if perto(0, -2) != "rua" or perto(-2, 0) != "rua" or perto(2, 0) != "rua":
                    px[x, y] = rgba("#53506a")
            elif "rua" in (perto(0, 1), perto(0, 4)):  # face do meio-fio virada para o jogador
                px[x, y] = rgba("#6d6a78" if perto(0, 1) == "rua" else "#8b8788")
            elif "rua" in (perto(0, 5), perto(3, 0), perto(-3, 0), perto(0, -3)):
                px[x, y] = rgba("#c9c2b8" if (x if perto(0, 5) == "rua" or perto(0, -3) == "rua" else y) % T else "#8b8788")
            elif tipo in ("onda", "borda") and any(perto(*v) not in (tipo,) for v in ((2, 0), (-2, 0), (0, 2), (0, -2))):
                px[x, y] = rgba("#8a8280" if tipo == "borda" else "#6c7280")
    return im


def pecas_do_mapa():
    """(peça, x, y do pé em metros) de tudo que a amostra sabe desenhar."""
    x0, _, _, y1 = d.PREDIOS["manauara_house"][0]
    yield casario.manauara_house(), x0, y1
    x0, _, _, y1 = d.BARRACAS["barraca_boa"]
    yield barracas.barraca_boa(), x0, y1
    yield barracas.fio(), x0 + 4, y1 + .01
    x0, _, _, y1 = d.BARRACAS["barraca_momo"]
    yield barracas.barraca_momo(), x0, y1
    x0, _, _, y1 = d.MESA_AMIGOS
    yield praca.mesa_amigos(), x0, y1
    x0, _, _, y1 = d.MONUMENTO
    yield praca.monumento(), x0, y1
    for i, (gx, gy, tam) in enumerate(d.ARVORES_OSM):
        if tam == 1:
            yield praca.arvore(i), gx + .5, gy + 1
    for faz, lista in ((praca.banco, d.BANCOS_OSM), (praca.lixeira, d.LIXEIRAS_OSM), (praca.poste, d.POSTES_OSM)):
        for gx, gy in lista:
            yield faz(), gx + .5, gy + 1


def focos():
    """Poças de luz em metros: postes, barracas e portas."""
    for gx, gy in d.POSTES_OSM:
        yield gx + .5, gy + .6, 7, 5.6
    for x0, _, x1, y1 in d.BARRACAS.values():
        yield (x0 + x1) / 2, y1 - 1, 7, 6.4
    x0, _, _, y1 = d.PREDIOS["manauara_house"][0]
    for i in range(4):
        yield x0 + 1.5 + 3 * i, y1 + .3, 2.6, 2.4


def del_(linha, coluna):
    folha = Image.open(AQUI.parents[2] / "public/assets/sprites/del/del-sheet.png").convert("RGBA")
    return Peca(folha.crop((coluna * 32, linha * 56, coluna * 32 + 32, linha * 56 + 56)), (16, 55), None, (0, -2, 9, 3))


def tela(gx0, gy0, linha, coluna, dx, dy):
    """Uma tela de jogo; a Del entra com os pés em (dx, dy) px."""
    cena, brilho = chao(gx0, gy0), Image.new("RGBA", (W, H))
    itens = [(p, round((x - gx0) * T), round((y - gy0) * T)) for p, x, y in pecas_do_mapa()]
    itens = [(p, x, y) for p, x, y in itens if -300 < x < W + 100 and -100 < y < H + 120]
    itens.append((del_(linha, coluna), dx, dy))
    sombras = Tela(W, H)
    for p, x, y in itens:
        if p.faixa:
            fx, fy, larg, alt = p.faixa
            sombras.im.paste(SOMBRA, (x + fx, y + fy, x + fx + larg, y + fy + alt))
        if p.sombra:
            sx, sy, rx, ry = p.sombra
            ImageDraw.Draw(sombras.im).ellipse((x + sx - rx, y + sy - ry, x + sx + rx, y + sy + ry), fill=SOMBRA)
    cena.alpha_composite(sombras.im)
    folga = 300
    grande, luzes = Image.new("RGBA", (W + 2 * folga, H + 2 * folga)), Image.new("RGBA", (W + 2 * folga, H + 2 * folga))
    for p, x, y in sorted(itens, key=lambda i: i[2]):
        onde = (x - p.pe[0] + folga, y - p.pe[1] + folga)
        grande.alpha_composite(p.im, onde)
        luzes.paste((0, 0, 0, 0), onde, p.im.getchannel("A"))  # quem está na frente tapa a luz
        if p.brilho:
            luzes.alpha_composite(p.brilho, onde)
    recorte = (folga, folga, folga + W, folga + H)
    cena.alpha_composite(grande.crop(recorte))
    brilho.alpha_composite(luzes.crop(recorte))
    acesos = [((x - gx0) * T, (y - gy0) * T, rx * T, ry * T) for x, y, rx, ry in focos()]
    return luz.ilumina(cena, brilho, luz.mapa(W, H, acesos))


def folha_de_pecas():
    """Objetos soltos, sem a noite, sobre fundo liso."""
    lista = [casario.manauara_house(), praca.monumento(), barracas.barraca_boa(), barracas.barraca_momo(),
             praca.arvore(24), praca.arvore(15), praca.poste(), praca.mesa_amigos(), praca.banco(), praca.lixeira(),
             del_(0, 0)]
    im = Image.new("RGBA", (480, 370), rgba("#4a4f70"))
    lugares = [(8, 8), (212, 4), (364, 8), (364, 104), (8, 260), (104, 260), (184, 252), (232, 312), (308, 340),
               (340, 336), (366, 304)]
    for p, onde in zip(lista, lugares):
        im.alpha_composite(p.im, onde)
        if p.brilho:
            im.alpha_composite(p.brilho, onde)
    return im


def salva(im, escala, destino):
    im.convert("RGB").resize((im.width * escala, im.height * escala), Image.Resampling.NEAREST).save(destino)


if __name__ == "__main__":
    saida = Path(sys.argv[1])
    saida.mkdir(parents=True, exist_ok=True)
    salva(tela(-80, 89, 2, 2, 146, 172), 3, saida / "amostra-barracas.png")
    salva(tela(-20, 72, 0, 0, 176, 222), 3, saida / "amostra-praca.png")
    salva(tela(-5, 73, 2, 4, 330, 224), 3, saida / "amostra-praca-borda.png")
    salva(folha_de_pecas(), 4, saida / "pecas.png")
