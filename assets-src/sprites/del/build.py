"""Gera os PNGs da Del a partir das grades de texto desta pasta.

Uso, na raiz do projeto: python3 assets-src/sprites/del/build.py
"""
from pathlib import Path

from PIL import Image

SOURCE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = SOURCE_DIR.parents[2] / "public/assets/sprites/del"


def build(source: Path) -> None:
    header, grid = source.read_text(encoding="utf-8").split("\ngrid\n")
    lines = [line for line in header.splitlines() if not line.startswith("#")]
    width, height, top = (int(value) for value in lines[0].split()[1:])
    palette = {line[0]: (*bytes.fromhex(line.split()[1]), 255) for line in lines[1:]}
    palette["."] = (0, 0, 0, 0)

    image = Image.new("RGBA", (width, height))
    for y, row in enumerate(grid.splitlines(), start=top):
        if len(row) != width:
            raise ValueError(f"{source.name}: linha y={y} tem {len(row)} colunas, esperado {width}")
        for x, key in enumerate(row):
            image.putpixel((x, y), palette[key])
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    image.save(OUTPUT_DIR / f"{source.stem}.png")


for path in sorted(SOURCE_DIR.glob("*.txt")):
    build(path)
