"""Luz da noite: um mapa de cores que multiplica a cena, com poças quentes em degraus."""
from PIL import Image, ImageChops

from base import rgba

NOITE = "#8a9cd2"
# da borda para o centro: tamanho da poça e cor
DEGRAUS = ((1.0, "#aea4b0"), (.76, "#e0b38e"), (.5, "#ffd08c"))


def mapa(w, h, focos):
    """`focos` são elipses (x, y, raio x, raio y). Poças vizinhas se fundem.
    Entre dois degraus há uma faixa curta em xadrez."""
    im = Image.new("RGB", (w, h), rgba(NOITE)[:3])
    px = im.load()
    for y in range(h):
        for x in range(w):
            soma = sum(1 / (((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 + .01) ** 2 for a, b, rx, ry in focos)
            d = soma ** -.25 if soma else 9
            d += ((x + y) % 2 - .5) * .035
            for raio, cor in DEGRAUS:
                if d <= raio:
                    px[x, y] = rgba(cor)[:3]
    return im


def ilumina(cena, brilho, luz):
    im = ImageChops.multiply(cena.convert("RGB"), luz).convert("RGBA")
    im.alpha_composite(brilho)
    return im
