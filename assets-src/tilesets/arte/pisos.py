"""Pisos em tiles de 16 px que se repetem sem emenda."""
import math

from base import T, Tela, sorte


def asfalto(v):
    t = Tela(T, T, "#787280")
    for i in range(9):
        x, y = int(sorte(v, i, 1) * 14) + 1, int(sorte(v, i, 2) * 14) + 1
        c = ("#706a79", "#6c6676", "#827c89")[i % 3]
        t.r(x, y, 1 + (i % 2), 1, c)
    if v == 3:  # remendo discreto
        for x, y in ((3, 9), (4, 8), (5, 8), (6, 7), (7, 7), (8, 6), (9, 6), (10, 6), (11, 5)):
            t.p(x, y, "#635d70")
    return t.im


def laje(v, junta, base, claro, escuro):
    """Placa de 1 x 1: junta em cima e à esquerda, quina clara e desgaste."""
    t = Tela(T, T, (base, base, claro, escuro)[v])
    t.r(0, 0, T, 1, junta)
    t.r(0, 0, 1, T, junta)
    t.r(1, 1, T - 1, 1, claro if v != 2 else base)
    for i in range(3):
        x, y = 3 + int(sorte(v, i, 5) * 10), 4 + int(sorte(v, i, 6) * 9)
        t.r(x, y, 2 - i % 2, 1, escuro if v != 3 else base)
    return t.im


CALCADA = dict(junta="#827d80", base="#a39d99", claro="#a9a39e", escuro="#9d9794")
BORDA = dict(junta="#8f867f", base="#b0a698", claro="#b7ad9f", escuro="#a99f92")


def granito(i, v):
    """Placa de 2 x 1 do lado do Largo: i é a metade; quem monta alterna as fileiras."""
    t = Tela(T, T, "#8c9199" if v < 2 else "#878c95")
    t.r(0, 0, T, 1, "#6d727f")
    t.r(0, 1, T, 1, "#999ea4")
    if i == 0:
        t.r(0, 0, 1, T, "#6d727f")
        t.r(1, 1, 1, T - 1, "#999ea4")
    for k in range(5):
        x, y = 2 + int(sorte(v, i, k, 7) * 13), 3 + int(sorte(v, i, k, 8) * 12)
        t.p(x, y, "#7f8490" if k % 2 else "#989da4")
    return t.im


CLARAS = ("#beb6a8", "#b7afa2", "#c5bdaf")
ESCURAS = ("#77808f", "#717a8a", "#7e8795")


def onda(i, j):
    """Pedaço (i, j) da onda de 2 x 3 tiles, em pedrinhas de 4 px com juntas desencontradas."""
    t = Tela(T, T)

    def clara(x, y):
        return (x + 7 * math.sin(2 * math.pi * y / 48)) % 32 >= 16

    for y in range(T):
        for x in range(T):
            gx, gy = i * T + x, j * T + y
            fileira = gy // 4
            desvio = 2 * (fileira % 2)
            pedra = ((gx + desvio) % 32) // 4
            cores = CLARAS if clara(gx, gy) else ESCURAS
            c = cores[int(sorte(pedra, fileira, 3) * 3)]
            if gy % 4 == 3 and (gx + desvio) % 4 == 3:  # canto das pedrinhas
                c = "#aba395" if clara(gx, gy) else "#6a7384"
            if clara(gx, gy) != clara(gx + 1, gy):  # fio entre as duas cores
                c = "#979791"
            t.p(x, y, c)
    return t.im


def terraco(i, j):
    """Quarto de uma placa de 2 x 2 do terraço do Teatro, com losango rosado nos encontros."""
    t = Tela(T, T, "#a39aa0")
    for x, y in ((x, y) for y in range(T) for x in range(T)):
        gx, gy = i * T + x, j * T + y
        canto = min(gx, 32 - gx) + min(gy, 32 - gy)
        if canto <= 5:
            t.p(x, y, "#8a7f8a" if canto == 5 else "#a28d95")
        elif gx == 0 or gy == 0:
            t.p(x, y, "#8a7f8a")
        elif gx == 1 or gy == 1:
            t.p(x, y, "#aca3a7")
        elif sorte(gx, gy, 31) > .975:
            t.p(x, y, "#9a9199")
    return t.im


def faixa(v):
    """Faixa de pedestre: listra branca gasta sobre o asfalto."""
    t = Tela(T, T)
    t.im.paste(asfalto(v % 3))
    for y in range(T):
        for x in range(4, 12):
            if sorte(v, x // 2, y, 33) > (.07 if x in (4, 5, 10, 11) else .03):
                t.p(x, y, "#cfc9c4" if sorte(v, x, y // 3, 34) > .2 else "#c2bcba")
    return t.im


def tiles():
    """Todos os pisos, por nome."""
    p = {("rua", v): asfalto(v) for v in range(4)}
    p |= {("calcada", v): laje(v, **CALCADA) for v in range(4)}
    p |= {("borda", v): laje(v, **BORDA) for v in range(4)}
    p |= {("pedra", i, v): granito(i, v) for i in range(2) for v in range(4)}
    p |= {("onda", i, j): onda(i, j) for i in range(2) for j in range(3)}
    p |= {("terraco", i, j): terraco(i, j) for i in range(2) for j in range(2)}
    p |= {("faixa", v): faixa(v) for v in range(4)}
    return p


def chave(tipo, gx, gy):
    """Qual tile cai no ponto (gx, gy) do mapa."""
    v = (0, 0, 0, 1, 1, 1, 1, 2, 3, 3)[int(sorte(gx, gy, 11) * 10)]
    if tipo == "onda":
        return tipo, gx % 2, gy % 3
    if tipo == "terraco":
        return tipo, gx % 2, gy % 2
    if tipo == "pedra":
        i = (gx + gy) % 2
        return tipo, i, min(3, int(sorte(gx - i, gy, 12) * 4))
    if tipo == "rua":
        return tipo, 3 if sorte(gx, gy, 13) > .94 else v % 3
    return tipo, v
