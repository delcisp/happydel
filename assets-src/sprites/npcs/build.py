"""Gera a folha dos personagens que conversam a partir dos textos desta pasta.

Uso, na raiz do projeto: python3 assets-src/sprites/npcs/build.py
Folha: quadros de 32x56, um personagem por linha. Colunas: 0 parado, 1 respiração.
As oito primeiras linhas são de frente (ORDER); as duas últimas, as vendedoras de perfil para a direita (perfil.py).

Cada personagem tem cores, camadas e desenhos próprios; os comuns ficam em comum.txt.
  color <tecla> <hex> <descrição>
  waist <y>                      a respiração desce tudo o que está acima desta linha
  layer <parte> <parte>@dx,dy    da mais distante para a mais próxima; ~parte espelha
  detail ...                     igual a layer, sem o contorno escuro em volta
  part <nome> <x> <y>            seguido da grade; o ponto é transparente
"""
from pathlib import Path

from PIL import Image

SOURCE_DIR = Path(__file__).resolve().parent
OUTPUT = SOURCE_DIR.parents[2] / "public/assets/sprites/npcs/npcs-sheet.png"
WIDTH, HEIGHT = 32, 56
AXIS = 16  # coluna central dos pés, como na Del
ORDER = [
    "maria_gabriela", "beatriz_lorena", "isabele", "wesley",
    "luiz_felipe", "marcos", "vendedora_boa", "vendedora_momo",
]
Pixels = dict[tuple[int, int], str]


def read(name: str) -> tuple[dict[str, Pixels], dict[str, tuple[int, ...]], list[tuple[str, list[str]]], int]:
    parts: dict[str, Pixels] = {}
    colors: dict[str, tuple[int, ...]] = {}
    layers: list[tuple[str, list[str]]] = []
    waist, current, left, y = 35, {}, 0, 0
    for line in (SOURCE_DIR / f"{name}.txt").read_text(encoding="utf-8").splitlines():
        word, *rest = line.split() or ["#"]
        if word == "color":
            colors[rest[0]] = (*bytes.fromhex(rest[1]), 255)
        elif word == "waist":
            waist = int(rest[0])
        elif word in ("layer", "detail"):
            layers.append((word, rest))
        elif word == "part":
            current = parts[rest[0]] = {}
            left, y = int(rest[1]), int(rest[2])
        elif word != "#":
            current.update({(left + i, y): key for i, key in enumerate(line) if key != "."})
            y += 1
    return parts, colors, layers, waist


def place(item: str, parts: dict[str, Pixels]) -> Pixels:
    name, _, offset = item.partition("@")
    dx, dy = map(int, offset.split(",")) if offset else (0, 0)
    pixels = parts[name.lstrip("~")]
    if name.startswith("~"):
        pixels = {(2 * AXIS - x, y): key for (x, y), key in pixels.items()}
    return {(x + dx, y + dy): key for (x, y), key in pixels.items()}


def outline(pixels: Pixels) -> Pixels:
    around = {(x + dx, y + dy) for x, y in pixels for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))}
    return dict.fromkeys(around, "K") | pixels


def idle(name: str, common: dict[str, Pixels], base: dict[str, tuple[int, ...]]) -> tuple[Image.Image, int]:
    own, colors, layers, waist = read(name)
    parts, palette = common | own, base | colors
    figure: Pixels = {}
    for kind, items in layers:
        layer: Pixels = {}
        for item in items:
            layer |= place(item, parts)
        figure |= outline(layer) if kind == "layer" else layer
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    for spot, key in figure.items():
        image.putpixel(spot, palette[key])  # fora do quadro dá erro, de propósito
    return image, waist


def breathe(image: Image.Image, waist: int) -> Image.Image:
    """Como na Del: cabeça e tronco descem 1 px; quadril, mãos e pés ficam parados."""
    result = image.copy()
    result.paste((0, 0, 0, 0), (0, 0, WIDTH, 1))
    result.paste(image.crop((0, 0, WIDTH, waist)), (0, 1))
    return result


def main() -> None:
    from perfil import SELLERS, seller  # aqui dentro porque perfil.py usa funções deste arquivo

    common, base, _, _ = read("comum")
    figures = [idle(name, common, base) for name in ORDER] + [seller(name) for name in SELLERS]
    sheet = Image.new("RGBA", (WIDTH * 2, HEIGHT * len(figures)))
    for row, (image, waist) in enumerate(figures):
        sheet.paste(image, (0, row * HEIGHT))
        sheet.paste(breathe(image, waist), (WIDTH, row * HEIGHT))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
