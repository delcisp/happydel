"""Gera a folha dos donos das cinco barracas de comida: 2 colunas (parado e respiração) x 5 linhas de 32x56.

Uso, na raiz do projeto: python3 assets-src/sprites/donos/build.py
Todos de perfil, virados para o Largo: churrasquinho e kikão para a direita; tacacá, cupuaçu e pipoca para a
esquerda. Pessoas inventadas. O corpo é montado por figurantes/build.py, com pessoas próprias desta folha; o
avental, por npcs/perfil.py. Os pés ficam na mesma linha dos figurantes.
"""
import sys
from pathlib import Path

from PIL import Image

SPRITES = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SPRITES / "npcs"))
from perfil import figurantes, side_apron  # noqa: E402

OUTPUT = SPRITES.parents[1] / "public/assets/sprites/donos/donos-sheet.png"
WIDTH, HEIGHT, AXIS = figurantes.WIDTH, figurantes.HEIGHT, figurantes.AXIS
FACING_LEFT = ("tacaca", "cupuacu", "pipoca")
# na ordem das linhas da folha: (pessoa, tom do avental)
OWNERS = {
    "tacaca": ("corpo=m desce=2 pele=morena cabelo=ondulado:grisalho topo=camisa:branco baixo=calca:marinho"
               " calcado=tenis:couro extra=barba", "verde"),
    "churrasquinho": ("corpo=f desce=1 pele=negra cabelo=coque:preto topo=blusa:vermelho baixo=calca:jeans"
                      " calcado=tenis:branco extra=argola", "marrom"),
    "kikao": ("corpo=m desce=1 pele=clara cabelo=bone:castanho acessorio=amarelo topo=camiseta:azul baixo=calca:cinza"
              " calcado=tenis:vermelho", "vermelho"),
    "cupuacu": ("corpo=f desce=2 largo=1 pele=retinta cabelo=cachos:castanho topo=blusa:amarelo baixo=evase:roxo"
                " calcado=sandalia:couro extra=argola", "roxo"),
    "pipoca": ("corpo=m desce=3 pele=parda cabelo=curto:prata topo=camisa:vermelho estampa=listras:branco"
               " baixo=calca:marrom calcado=tenis:couro extra=bigode", "branco"),
}


def mirrored(image: Image.Image) -> Image.Image:
    """Vira para a esquerda sem tirar os pés do eixo."""
    result = Image.new("RGBA", image.size)
    result.paste(image.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (2 * AXIS + 1 - WIDTH, 0))
    return result


def main() -> None:
    parts, base, tones, _ = figurantes.load()
    sheet = Image.new("RGBA", (WIDTH * 2, HEIGHT * len(OWNERS)))
    for row, (name, (description, tone)) in enumerate(OWNERS.items()):
        person = dict(item.split("=") for item in description.split())
        figure = figurantes.Figure(person, parts, figurantes.palette_of(person, base, tones))
        colors = [(*bytes.fromhex(color), 255) for color in tones[tone]]
        still = side_apron(figure, colors, 31 + figure.drop, 15)
        if name in FACING_LEFT:
            still = mirrored(still)
        sheet.paste(still, (0, row * HEIGHT))
        sheet.paste(figurantes.breathe(still, figure.waist), (WIDTH, row * HEIGHT))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
