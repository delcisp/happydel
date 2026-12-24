"""Casarões: telhado de barro, platibanda e fachada com portas altas."""
from PIL import Image

from base import T, Peca, Tela, ladrilha, rgba, sorte

BARRO = ("#5a2838", "#823b3d", "#a65043", "#c0664c", "#d98a62")
TERRACOTA = ("#6b2f3a", "#8e4240", "#b05a4a", "#cc7a5c")
BEGE = ("#96735c", "#bf9b70", "#dab782", "#e6c993", "#f8e4b6")
MADEIRA = ("#3a2232", "#5a3438", "#74463f", "#8e5b48")
LUZ = ("#e08a3e", "#ffb84f", "#ffd77a", "#fff1d0")


def telha(i, j):
    """Tile de telha capa e canal: 2 x 2 telhas, em um padrão de 4 x 4 tiles."""
    t = Tela(T, T, BARRO[1])
    for n in range(2):
        for m in range(2):
            x, y = n * 8, m * 8
            v = sorte(i * 2 + n, j * 2 + m, 23)
            meio, luz = (BARRO[2], BARRO[3]) if v < .82 else (BARRO[3], BARRO[4]) if v > .95 else (BARRO[2], BARRO[2])
            t.r(x, y, 8, 8, BARRO[1])
            t.r(x + 6, y, 1, 8, BARRO[0])
            t.r(x + 5, y + 3, 3, 1, BARRO[0])  # fim da telha de canal
            t.r(x, y, 5, 7, meio)
            t.r(x + 1, y, 2, 6, luz)
            t.r(x + 4, y, 1, 7, BARRO[1])
            t.r(x, y + 6, 5, 1, BARRO[1])
            t.r(x + 1, y + 7, 3, 1, BARRO[0])
            t.p(x, y + 6, BARRO[0])
            t.p(x + 4, y + 6, BARRO[0])
    return t.im


def escurece(im, f):
    return Image.merge("RGBA", [b.point(lambda v: round(v * f)) if k < 3 else b for k, b in enumerate(im.split())])


def telhado(w, h, recuo=40, cume=36):
    """Quatro águas: a da frente clara, as dos lados giradas e mais escuras, e a cumeeira."""
    tiles = {(i, j): telha(i, j) for i in range(4) for j in range(4)}
    frente = ladrilha(tiles, w, h, lambda i, j: (i % 4, j % 4))
    lado = escurece(ladrilha(tiles, h, w, lambda i, j: (i % 4, j % 4)).rotate(90, expand=True), .8)
    fundo = escurece(frente.transpose(Image.Transpose.FLIP_TOP_BOTTOM), .72)
    im = frente.copy()
    t = Tela(w, h)
    for y in range(h):
        dx = recuo * (h - y) // (h - cume) if y >= cume else recuo * y // cume
        for x in range(w):
            borda = min(x, w - 1 - x)
            if borda < dx:
                im.putpixel((x, y), (lado if x > w // 2 else lado.transpose(Image.Transpose.FLIP_LEFT_RIGHT)).getpixel((x, y)))
            elif y < cume:
                im.putpixel((x, y), fundo.getpixel((x, y)))
            if abs(borda - dx) <= 2 or (borda > dx and abs(y - cume) <= 2):
                d = borda - dx if borda <= dx + 2 else y - cume
                c = (BARRO[0], BARRO[3], BARRO[4], BARRO[3], BARRO[1])[d + 2]
                t.p(x, y, BARRO[1] if (y if borda <= dx + 2 else x) % 7 == 0 else c)
    im.alpha_composite(t.im)
    return im


def porta(alto=64):
    """Folha dupla com almofadas, bandeira de vidro acesa e cercadura. 32 px de largura."""
    t, b = Tela(32, alto), Tela(32, alto)
    t.r(0, 2, 32, alto - 2, TERRACOTA[2])
    t.r(1, 0, 30, 3, TERRACOTA[3])
    t.r(0, 2, 1, alto - 2, TERRACOTA[3])
    t.r(31, 2, 1, alto - 2, TERRACOTA[1])
    t.r(13, 0, 6, 5, TERRACOTA[3])  # fecho
    t.r(13, 5, 6, 1, TERRACOTA[1])
    t.r(4, 6, 24, alto - 6, MADEIRA[0])
    for x, y in ((4, 6), (5, 6), (4, 7), (26, 6), (27, 6), (27, 7)):  # verga em arco abatido
        t.p(x, y, TERRACOTA[1])
    for i in range(4):  # bandeira
        x = 6 + i * 5
        b.r(x, 8, 4, 9, LUZ[1])
        b.r(x, 8, 4, 2, LUZ[0])
        b.r(x + 1, 12, 2, 4, LUZ[2])
    t.r(4, 19, 24, 2, TERRACOTA[1])
    for x in (5, 17):
        t.r(x, 21, 10, alto - 23, MADEIRA[2])
        t.r(x, 21, 1, alto - 23, MADEIRA[3])
        for k in range(3):  # vidros do alto da folha
            b.r(x + 2, 24 + k * 6, 3, 5, LUZ[1] if k else LUZ[0])
            b.r(x + 6, 24 + k * 6, 3, 5, LUZ[1] if k < 2 else LUZ[2])
        t.r(x + 2, 45, 7, alto - 50, MADEIRA[1])
        t.r(x + 3, 46, 6, alto - 51, MADEIRA[3])
        t.r(x + 3, 47, 5, alto - 53, MADEIRA[2])
    t.r(15, 21, 2, alto - 23, MADEIRA[0])
    t.r(13, 43, 1, 3, LUZ[2])
    t.r(18, 43, 1, 3, LUZ[2])
    t.r(0, alto - 7, 4, 7, TERRACOTA[1])
    t.r(28, alto - 7, 4, 7, TERRACOTA[1])
    t.r(2, alto - 2, 28, 2, BEGE[1])  # soleira
    return t.im, b.im


def fachada(w, h, portas):
    t, b = Tela(w, h, BEGE[2]), Tela(w, h)
    for i in range(w * h // 260):  # reboco com manchas pequenas
        x, y = int(sorte(i, 1) * w), 24 + int(sorte(i, 2) * (h - 26))
        t.r(x, y, 2 + int(sorte(i, 3) * 3), 1, BEGE[3] if i % 3 else BEGE[1])
    # platibanda: capa, almofadas e cornija
    t.r(0, 0, w, 24, BEGE[2])
    t.r(0, 0, w, 2, BEGE[4])
    t.r(0, 2, w, 2, BEGE[3])
    t.r(0, 4, w, 1, BEGE[0])
    for x in range(0, w, 48):
        t.r(x + 8, 7, 32, 8, TERRACOTA[2])
        t.r(x + 8, 7, 32, 1, TERRACOTA[1])
        t.r(x + 8, 7, 1, 8, TERRACOTA[1])
        t.r(x + 8, 14, 32, 1, TERRACOTA[3])
        t.r(x, 5, 1, 12, BEGE[1])
        t.r(x + 47, 5, 1, 12, BEGE[1])
    t.r(0, 17, w, 3, TERRACOTA[2])
    t.r(0, 17, w, 1, TERRACOTA[3])
    for x in range(1, w, 6):  # dentículos
        t.r(x, 20, 3, 3, BEGE[3])
        t.r(x + 3, 20, 3, 3, BEGE[0])
    t.r(0, 23, w, 3, BEGE[0])
    t.r(0, 26, w, 2, BEGE[1])
    # soco e cunhais
    t.r(0, h - 9, w, 9, TERRACOTA[1])
    t.r(0, h - 9, w, 1, TERRACOTA[3])
    t.r(0, h - 1, w, 1, TERRACOTA[0])
    for x in (0, w - 6):
        for y in range(28, h - 9, 8):
            t.r(x, y, 6, 7, BEGE[4] if (y // 8) % 2 else BEGE[3])
            t.r(x, y + 7, 6, 1, BEGE[1])
    folha, luz = porta()
    for cx in portas:
        t.r(cx + 16, h - 60, 2, 51, BEGE[1])  # sombra da cercadura
        t.im.alpha_composite(folha, (cx - 16, h - 64))
        b.im.alpha_composite(luz, (cx - 16, h - 64))
    return t.im, b.im


def manauara_house(w=192, h=208, frente=96):
    """Casarão térreo de esquina. O letreiro é pendência da Delciane e não aparece."""
    im = Image.new("RGBA", (w, h))
    im.paste(telhado(w, h - frente), (0, 0))
    corpo, luz = fachada(w, frente, (24, 72, 120, 168))
    im.paste(corpo, (0, h - frente))
    t = Tela(w, h)
    for x0, claro in ((0, BEGE[3]), (w - 5, BEGE[2])):  # platibanda dos lados, vista de cima
        t.r(x0, 0, 5, h - frente, claro)
        t.r(x0 + (4 if x0 == 0 else 0), 0, 1, h - frente, BEGE[1])
    t.r(5, h - frente - 3, w - 10, 3, BARRO[0])
    t.r(0, 0, 1, h, "#2f2035")
    t.r(w - 1, 0, 1, h, "#2f2035")
    t.r(0, h - frente, w, 1, "#fff0cc")
    im.alpha_composite(t.im)
    brilho = Image.new("RGBA", (w, h))
    brilho.paste(luz, (0, h - frente))
    return Peca(im, (0, h), brilho, faixa=(w, 6 - h, 7, h - 6))
