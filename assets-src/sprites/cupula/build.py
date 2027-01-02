"""Luz da cúpula acesa, para somar por cima do mapa e da vista do telescópio (mistura aditiva)."""
import math
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[3]
QUENTE = (255, 190, 96)


def luz(larg, alto, cx, base, raio, altura, topo_faixa, alto_faixa):
    """Clarão em degraus em volta, calota clareada e a faixa de vitrais bem acesa."""
    im = Image.new("RGBA", (larg, alto))
    px = im.load()
    for y in range(alto):
        for x in range(larg):
            dx = (x + .5 - cx) / raio
            dy = (base - y - .5) / altura
            d = math.hypot(dx, dy)
            a = 0
            if dy > 0 and d <= 1:
                a = 92 if (x + y) % 2 else 78
            elif dy > -.45:
                for limite, forca in ((1.12, 46), (1.26, 28), (1.44, 14)):
                    if d <= limite:
                        a = forca
                        break
            if topo_faixa <= y < topo_faixa + alto_faixa and abs(dx) <= 1:
                a = 190 if (x // 3) % 4 else 60
            if a:
                px[x, y] = QUENTE + (a,)
    return im


def main():
    destino = RAIZ / "public/assets/sprites/cupula"
    destino.mkdir(parents=True, exist_ok=True)
    luz(256, 136, 128, 100, 84, 70, 104, 6).save(destino / "mapa.png", optimize=True)
    luz(232, 116, 116, 80, 76, 56, 78, 4).save(destino / "telescopio.png", optimize=True)


if __name__ == "__main__":
    main()
