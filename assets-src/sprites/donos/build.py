"""Gera a folha dos donos das cinco barracas de comida: 2 colunas (parado e respiração) x 5 linhas de 32x56.

Uso, na raiz do projeto: python3 assets-src/sprites/donos/build.py
Pessoas inventadas. O corpo é montado por figurantes/build.py, com pessoas próprias desta folha; o avental
é desenhado aqui. Os pés ficam na mesma linha dos figurantes.
"""
import importlib.util
from pathlib import Path

from PIL import Image

SPRITES = Path(__file__).resolve().parents[1]
OUTPUT = SPRITES.parents[1] / "public/assets/sprites/donos/donos-sheet.png"
SPEC = importlib.util.spec_from_file_location("figurantes_build", SPRITES / "figurantes/build.py")
figurantes = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(figurantes)

WIDTH, HEIGHT = figurantes.WIDTH, figurantes.HEIGHT
# na ordem das linhas da folha: (pessoa, tom do avental)
OWNERS = {
    "tacaca": ("corpo=m desce=2 pele=morena cabelo=ondulado:grisalho topo=camisa:branco baixo=calca:marinho"
               " calcado=tenis:couro extra=barba danca=baixo", "verde"),
    "churrasquinho": ("corpo=f desce=1 pele=negra cabelo=coque:preto topo=blusa:vermelho baixo=calca:jeans"
                      " calcado=tenis:branco extra=argola danca=baixo", "marrom"),
    "kikao": ("corpo=m desce=1 pele=clara cabelo=bone:castanho acessorio=amarelo topo=camiseta:azul baixo=calca:cinza"
              " calcado=tenis:vermelho danca=baixo", "vermelho"),
    "cupuacu": ("corpo=f desce=2 largo=1 pele=retinta cabelo=cachos:castanho topo=blusa:amarelo baixo=evase:roxo"
                " calcado=sandalia:couro extra=argola danca=baixo", "roxo"),
    "pipoca": ("corpo=m desce=3 pele=parda cabelo=curto:prata topo=camisa:vermelho estampa=listras:branco"
               " baixo=calca:marrom calcado=tenis:couro extra=bigode danca=baixo", "branco"),
}


def apron(image: Image.Image, tone: list[str], top: int, length: int) -> None:
    """Peitilho com alças, cintura marcada e bolso."""
    fold, shade, base, light = ((*bytes.fromhex(color), 255) for color in tone)
    for y in range(top, top + length):
        row = y - top
        half = 3 if row < 5 else 4 + (row > 9)
        for x in range(16 - half, 17 + half):
            color = light if x == 16 - half else shade if x > 14 + half else base
            if row in (0, 5):
                color = light if row == 0 else fold
            elif row == length - 1:
                color = fold
            elif row == 8 and 14 <= x <= 18:
                color = shade
            image.putpixel((x, y), color)
    for y in range(top - 3, top):
        image.putpixel((13, y), base)
        image.putpixel((19, y), shade)


def main() -> None:
    parts, base, tones, _ = figurantes.load()
    sheet = Image.new("RGBA", (WIDTH * 2, HEIGHT * len(OWNERS)))
    for row, (description, tone) in enumerate(OWNERS.values()):
        person = dict(item.split("=") for item in description.split())
        figure = figurantes.Figure(person, parts, figurantes.palette_of(person, base, tones))
        still = figure.upright("frente")
        apron(still, tones[tone], 31 + figure.drop, 15)
        sheet.paste(still, (0, row * HEIGHT))
        sheet.paste(figurantes.breathe(still, figure.waist), (WIDTH, row * HEIGHT))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
