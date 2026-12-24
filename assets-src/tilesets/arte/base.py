"""Ferramentas comuns da arte: pincel de pixels, contorno, sombra e a peça pronta para o mapa."""
from dataclasses import dataclass

from PIL import Image

T = 16
CONTORNO = "#221a33"


def rgba(c, a=255):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (a,)


def sorte(*n):
    """Número de 0 a 1 que depende só dos argumentos: a arte sai sempre idêntica."""
    h = 2166136261
    for v in n:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13
    h = (h * 0x5bd1e995) & 0xffffffff
    return ((h ^ (h >> 15)) & 0xffff) / 65536


class Tela:
    """Imagem com pincel que ignora o que cai fora."""

    def __init__(self, w, h, fundo=None):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w, h), rgba(fundo) if fundo else (0, 0, 0, 0))
        self.px = self.im.load()

    def p(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[x, y] = rgba(c)

    def r(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.p(xx, yy, c)

    def desenho(self, x, y, linhas, cores):
        """Desenha a partir de texto: cada letra é uma cor, ponto é vazio."""
        for j, linha in enumerate(linhas):
            for i, k in enumerate(linha):
                if k != ".":
                    self.p(x + i, y + j, cores[k])

    def cheio(self, x, y):
        return 0 <= x < self.w and 0 <= y < self.h and self.px[x, y][3] > 0

    def contorna(self, c=CONTORNO):
        borda = [(x, y) for y in range(self.h) for x in range(self.w) if not self.cheio(x, y)
                 and any(self.cheio(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in borda:
            self.p(x, y, c)


@dataclass
class Peca:
    """Objeto solto. `pe` é o ponto da imagem que encosta no chão; `brilho` não escurece à noite."""
    im: Image.Image
    pe: tuple
    brilho: Image.Image | None = None
    sombra: tuple | None = None  # elipse no chão: centro relativo ao pé e raios
    faixa: tuple | None = None  # sombra reta de prédio: x, y relativos ao pé, largura e altura
    focos: list | None = None  # poças de luz das portas em metros, a partir do pé: x, y, raio x, raio y


def ladrilha(tiles, w, h, escolhe):
    """Cobre w x h com tiles de 16 px; `escolhe(i, j)` diz qual entra em cada lugar."""
    im = Image.new("RGBA", (w, h))
    for j in range(0, h, T):
        for i in range(0, w, T):
            im.paste(tiles[escolhe(i // T, j // T)], (i, j))
    return im
