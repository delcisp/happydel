#!/usr/bin/env python3
"""Gera o mapa do Largo em public/assets/maps/. Precisa de Pillow e numpy.

Uso: python3 assets-src/tiled/gerar_planta.py
Cria largo-fundo.png, largo-objetos.png, largo-objetos.json, largo-luz.png e largo.tmj.
As posições ficam em largo_dados.py e o desenho em montar_arte.py. A saída é sempre idêntica.
"""
import json

import numpy as np

import largo_dados as d
import montar_arte
from montar_arte import GX0, GX1, GY0, GY1, H, MAPAS, T, W


class Colisao:
    """Grade de blocos onde a Del não pisa."""

    def __init__(self):
        self.solido = np.ones((H, W), bool)

    def trava(self, ret, valor=True):
        x0, y0, x1, y1 = ret
        self.solido[max(y0 - GY0, 0):max(y1 - GY0, 0), max(x0 - GX0, 0):max(x1 - GX0, 0)] = valor

    def fecha_fora(self):
        """Trava o chão que a Del não alcança: além das grades que fecham as ruas."""
        gx, gy = (int(v // 1) for v in d.PONTOS["del_inicio"])
        fila = [(gx - GX0, gy - GY0)]
        vistos = np.zeros((H, W), bool)
        while fila:
            x, y = fila.pop()
            if 0 <= x < W and 0 <= y < H and not self.solido[y, x] and not vistos[y, x]:
                vistos[y, x] = True
                fila += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
        self.solido = ~vistos


def colisao():
    c = Colisao()
    for _, ret, _ in d.CHAO:
        c.trava(ret, False)
    gy, gx = np.mgrid[GY0:GY1, GX0:GX1] + .5
    c.solido &= ~montar_arte.na_praca(gx, gy, d.PRACA["borda"])
    tx0, _, tx1, ty1 = d.TEATRO["portico"]
    fechados = d.JARDINS + [d.TEATRO["corpo"], *d.PORTICOS_LATERAIS, d.PAROQUIA["lote"], d.PALCO, d.PALCO_FUNDOS, d.ESTOJO_CORPO, d.MESA_AMIGOS, *d.MONUMENTO_BLOCOS]
    fechados += [(tx0, d.TEATRO["corpo"][3], tx1, ty1 + 1)]  # pórtico e a grade na frente da porta
    fechados += [ret for ret, *_ in d.MUROS + d.GRADES + d.QUIOSQUES + list(d.PREDIOS.values())]
    # sem 2 m fechados atrás, o teto esconderia a Del inteira
    fechados += [(x0, y0 - 2, x1, y1) for x0, y0, x1, y1 in d.BARRACAS.values()]
    # embaixo dos toldos a Del sumiria, entre as mesas e a parede
    fechados += [(x0, y0 - 1, x1, y0) for k, ((x0, y0, x1, _), *_) in d.PREDIOS.items()
                 if k.startswith("bar_") and montar_arte.na_costa_azevedo(x0, y0)]
    fechados += [(x, y, x + 2, y + 1) for x, y in d.MESAS_TAMBAQUI + d.MESAS_BARES + d.MESAS_MADEIRA]
    x, y = d.BANCO_DA_FOTO
    fechados.append((x - 1, y, x + 2, y + 1))
    soltos = [d.TELESCOPIO] + d.PLANTAS + d.LIXEIRAS_OSM + [(x, y) for x, y, *_ in d.POSTES_OSM + d.POSTES_EXTRAS]
    soltos += [(x, y) for x, y, _ in d.ARVORES_OSM] + montar_arte.bolas()
    # de lado, o banco ocupa dois blocos de comprido
    fechados += [(x, y - (vira in ("esquerda", "direita")), x + 1, y + 1) for x, y, vira in d.BANCOS_OSM]
    for ret in fechados + [(x, y, x + 1, y + 1) for x, y in soltos]:
        c.trava(ret)
    c.fecha_fora()
    return c


# Onde ficam os pés de quem senta, em px a partir do pé do móvel, e se a pessoa cobre o móvel
NO_BANCO = {"baixo": ("frente", 0, 1, True), "cima": ("costas", 0, -4, False),
            "direita": ("direita", 2, 0, True), "esquerda": ("esquerda", -2, 0, True)}
NA_MESA = {"direita": 3, "esquerda": 29}


def sentados():
    """Quem senta nas mesas e nos bancos, no formato de FIGURANTES."""
    def pessoa(gx, gy, quem, pose, dx, dy, na_frente):
        base = round((gy - GY0) * T)
        return (gx + dx / T, gy + dy / T, quem, pose, False, None, None, None, base + (1 if na_frente else -1))

    for (gx, gy), *quem in d.SENTADOS_MESAS:
        for numero, (pose, dx) in zip(quem, NA_MESA.items()):
            if numero is not None:
                yield pessoa(gx, gy + 1, numero, pose, dx, -2, True)
    lados = {(gx, gy): vira for gx, gy, vira in d.BANCOS_OSM}
    for (gx, gy), numero in d.SENTADOS_BANCOS:
        yield pessoa(gx + .5, gy + 1, numero, *NO_BANCO[lados[gx, gy]])


def salvar(c):
    MAPAS.mkdir(parents=True, exist_ok=True)
    ident = iter(range(1, 100000))

    def objeto(nome, x, y, w=0, h=0, **extra):
        return dict(id=next(ident), name=nome, type="", x=x, y=y, width=w, height=h, rotation=0, visible=True, **extra)

    def ponto(nome, gx, gy):
        return objeto(nome, round((gx - GX0) * T, 2), round((gy - GY0) * T, 2), point=True)

    def figurante(gx, gy, pessoa, pose, danca, ate, ate_y=None, foto=None, ordem=None):
        props = [("pessoa", "int", pessoa), ("pose", "string", pose), ("danca", "bool", danca)]
        if ate is not None:
            props.append(("ate_x", "int", round((ate - GX0) * T)))
        if ate_y is not None:
            props.append(("ate_y", "int", round((ate_y - GY0) * T)))
        if foto:
            props.append(("foto", "string", foto))
        if ordem is not None:
            props += [("sentado", "bool", True), ("ordem", "int", ordem)]
        return ponto("figurante", gx, gy) | dict(properties=[dict(name=n, type=t, value=v) for n, t, v in props])

    grupos = {
        "objetos": [objeto(nome, x, y, w, h, properties=[dict(name="base", type="int", value=base)])
                    for nome, x, y, w, h, base in montar_arte.montar()],
        "colisao": [objeto("", x * T, y * T, w * T, h * T) for x, y, w, h in montar_arte.retangulos(c.solido)],
        "pontos": [ponto(k, *p) for k, p in d.PONTOS.items()],
        "rotulos": [ponto(k, *p) for k, p in d.ROTULOS.items()],
        "vistas": [objeto(k, (x0 - GX0) * T, (y0 - GY0) * T, (x1 - x0) * T, (y1 - y0) * T)
                   for k, (x0, y0, x1, y1) in d.VISTAS.items()],
        "figurantes": [figurante(*f) for f in [*d.FIGURANTES, *sentados()]],
    }
    camadas = [dict(id=i, name=nome, type="objectgroup", x=0, y=0, opacity=1, visible=True, draworder="topdown",
                    objects=objs) for i, (nome, objs) in enumerate(grupos.items(), 1)]
    mapa = dict(type="map", version="1.10", tiledversion="1.10.2", orientation="orthogonal",
                renderorder="right-down", infinite=False, compressionlevel=-1, width=W, height=H,
                tilewidth=T, tileheight=T, nextlayerid=len(camadas) + 1, nextobjectid=next(ident),
                layers=camadas, tilesets=[])
    (MAPAS / "largo.tmj").write_text(
        json.dumps(mapa, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"mapa {W} x {H} blocos, {len(grupos['objetos'])} objetos, {len(grupos['colisao'])} retângulos de colisão")


if __name__ == "__main__":
    salvar(colisao())
