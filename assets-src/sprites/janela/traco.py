"""Desenho com o traço da cena do carro: tudo é feito 4 vezes maior e reduzido no fim."""
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

BIG = 4
INK = (20, 17, 28, 255)


def rgb(color) -> tuple:
    if isinstance(color, str):
        return tuple(int(color[i : i + 2], 16) for i in (1, 3, 5))
    return tuple(color[:3])


def mix(a, b, share: float) -> tuple:
    return tuple(round(x + (y - x) * share) for x, y in zip(rgb(a), rgb(b)))


def canvas(width: int, height: int) -> Image.Image:
    return Image.new("RGBA", (width * BIG, height * BIG))


def finish(image: Image.Image) -> Image.Image:
    """Reduz para o tamanho do jogo, com a cor certa nas bordas transparentes."""
    size = (image.width // BIG, image.height // BIG)
    alpha = image.getchannel("A")
    flat = Image.new("RGBA", image.size)
    flat.paste(image, (0, 0))
    small = flat.convert("RGBa").resize(size, Image.Resampling.BOX).convert("RGBA")
    small.putalpha(alpha.resize(size, Image.Resampling.BOX))
    return small


def curve(points: list, closed: bool = True, steps: int = 10) -> list:
    """Curva suave que passa por todos os pontos (Catmull-Rom)."""
    count = len(points)
    result = []
    for i in range(count if closed else count - 1):
        if closed:
            p = [points[(i + k - 1) % count] for k in range(4)]
        else:
            p = [points[min(max(i + k - 1, 0), count - 1)] for k in range(4)]
        for s in range(steps):
            t = s / steps
            result.append(
                tuple(
                    0.5
                    * (
                        2 * p[1][a]
                        + (p[2][a] - p[0][a]) * t
                        + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * t * t
                        + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * t**3
                    )
                    for a in (0, 1)
                )
            )
    if not closed:
        result.append(points[-1])
    return result


def fill(image: Image.Image, points: list, color) -> None:
    ImageDraw.Draw(image).polygon([(x * BIG, y * BIG) for x, y in points], color)


def strand(image: Image.Image, points: list, width: float, color) -> None:
    """Mecha ou linha com as pontas finas."""
    path = curve(points, closed=False, steps=12)
    left, right = [], []
    for i, (x, y) in enumerate(path):
        before, after = path[max(i - 1, 0)], path[min(i + 1, len(path) - 1)]
        dx, dy = after[0] - before[0], after[1] - before[1]
        size = max((dx * dx + dy * dy) ** 0.5, 1e-6)
        share = i / (len(path) - 1)
        half = width / 2 * min(1, 4 * share, 4 * (1 - share))
        left.append((x - dy / size * half, y + dx / size * half))
        right.append((x + dy / size * half, y - dx / size * half))
    fill(image, left + right[::-1], color)


def clipped(target: Image.Image, layer: Image.Image, mask: Image.Image) -> None:
    """Cola a camada só onde a máscara tem desenho."""
    layer.putalpha(ImageChops.multiply(layer.getchannel("A"), mask))
    target.alpha_composite(layer)


def outlined(image: Image.Image, width: float = 1) -> Image.Image:
    size = int(width * BIG) // 2 * 2 + 1
    grown = image.getchannel("A").point(lambda a: 255 if a > 120 else 0).filter(ImageFilter.MaxFilter(size))
    result = Image.new("RGBA", image.size, INK)
    result.putalpha(grown)
    result.alpha_composite(image)
    return result


def halo(image: Image.Image, cx: float, cy: float, radius: float, color, alpha: int, squash: float = 1) -> None:
    """Luz macia em volta de um ponto. Só clareia; em camada transparente, vira um véu."""
    side = 48
    spot = Image.new("L", (side, side))
    pixels = spot.load()
    for y in range(side):
        for x in range(side):
            d = (((x - side / 2 + 0.5) / (side / 2)) ** 2 + ((y - side / 2 + 0.5) / (side / 2)) ** 2) ** 0.5
            pixels[x, y] = round(alpha * max(0, 1 - d) ** 1.6)
    width, height = round(2 * radius * BIG), round(2 * radius * squash * BIG)
    layer = Image.new("RGBA", (width, height), (*rgb(color), 255))
    layer.putalpha(spot.resize((width, height), Image.Resampling.BICUBIC))
    full = Image.new("RGBA", image.size)
    full.paste(layer, (round(cx * BIG - width / 2), round(cy * BIG - height / 2)))
    image.alpha_composite(full)


def foliage(
    width: float, height: float, seed: int, light: tuple, dark="#0f1f27", mid="#1b3a35", warm="#8f8a3c"
) -> Image.Image:
    """Copa como as da cena do carro: massa escura e tufos de folhas que pegam a luz do poste."""
    random = Random(seed)
    image = canvas(round(width) + 8, round(height) + 8)
    draw = ImageDraw.Draw(image)
    cx, cy = width / 2 + 4, height / 2 + 4
    tufts = []
    for _ in range(round(width * height / 26)):
        x, y = random.uniform(-1, 1), random.uniform(-1, 1)
        if x * x + y * y < 0.86:
            tufts.append((cx + x * width * 0.46, cy + y * height * 0.44))
    size = max(3.2, min(width, height) * 0.13)

    def dab(x, y, r, color) -> None:
        draw.ellipse(((x - r) * BIG, (y - r * 0.72) * BIG, (x + r) * BIG, (y + r * 0.72) * BIG), color)

    draw.ellipse(((cx - width * 0.42) * BIG, (cy - height * 0.4) * BIG, (cx + width * 0.42) * BIG, (cy + height * 0.4) * BIG), dark)
    for x, y in tufts:
        dab(x, y, size, dark)
    image = outlined(image, 0.8)
    draw = ImageDraw.Draw(image)
    lx, ly = cx + light[0] * width / 2, cy + light[1] * height / 2
    reach = max(width, height)
    for x, y in sorted(tufts, key=lambda t: t[1]):
        near = max(0, 1 - (((x - lx) ** 2 + (y - ly) ** 2) ** 0.5) / (reach * 0.8))
        for _ in range(7):
            a, b = x + random.gauss(0, size * 0.55), y + random.gauss(0, size * 0.4)
            glow = near * random.uniform(0.35, 1.25)
            if random.random() < 0.3 + glow:
                r = random.uniform(0.55, 1.25)
                color = mix(mix(dark, mid, random.uniform(0.35, 1)), warm, min(0.95, glow * glow * 1.5))
                draw.ellipse(((a - r * 1.3) * BIG, (b - r * 0.7) * BIG, (a + r * 1.3) * BIG, (b + r * 0.7) * BIG), color)
    return image


def paste(scene: Image.Image, piece: Image.Image, x: float, y: float) -> None:
    """Cola com o canto em (x, y), em pixels do jogo."""
    layer = Image.new("RGBA", scene.size)
    layer.paste(piece, (round(x * BIG), round(y * BIG)))
    scene.alpha_composite(layer)
