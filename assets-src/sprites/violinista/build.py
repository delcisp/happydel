"""Gera a folha do violinista de rua: 4 quadros de 32x56, de frente, com o arco indo e voltando.

Uso, na raiz do projeto: python3 assets-src/sprites/violinista/build.py
Pessoa inventada. O corpo é montado por figurantes/build.py; os braços, o violino, o colete e o chapéu
são desenhados aqui, como em banda/build.py. Os pés ficam na mesma linha dos figurantes.
"""
import importlib.util
from pathlib import Path

from PIL import Image, ImageDraw

SPRITES = Path(__file__).resolve().parents[1]
OUTPUT = SPRITES.parents[1] / "public/assets/sprites/violinista/violinista-sheet.png"
SPEC = importlib.util.spec_from_file_location("figurantes_build", SPRITES / "figurantes/build.py")
figurantes = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(figurantes)

WIDTH, HEIGHT, FRAMES = 32, 56, 4
LINE = "#1c1420"
WOOD = ("#6e2a18", "#b4552a", "#e08a45", "#ffc27a")
PERSON = ("corpo=m desce=1 pele=morena cabelo=ondulado:grisalho topo=camisa:branco baixo=calca:marinho"
          " calcado=tenis:couro extra=bigode danca=baixo")
VEST = ("#3c0c20", "#641634", "#8c264a")
HAT = ("#2a1a22", "#4c3024", "#6c4836", "#8e664c")
# da mão até a corda, inclinação do corpo e cotovelo do braço do arco, por quadro
MOVES = ((6, 0, (7, 36)), (9, 0, (6, 36)), (13, 1, (6, 35)), (9, 0, (6, 36)))
STRINGS = (22, 32)  # onde o arco toca o violino
BOW = (.76, -.65)  # direção do arco, da mão para a ponta
BOW_LENGTH = 17


def layer() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    return image, ImageDraw.Draw(image)


def outlined(image: Image.Image) -> Image.Image:
    """Contorno de 1 pixel em volta do desenho."""
    result = Image.new("RGBA", image.size)
    shade = Image.new("RGBA", image.size, LINE)
    alpha = image.getchannel("A")
    for step in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        moved = Image.new("L", image.size)
        moved.paste(alpha, step)
        result.paste(shade, (0, 0), moved)
    result.alpha_composite(image)
    return result


def arm(points: list[tuple[int, int]], sleeve: list[str], skin: list[str]) -> Image.Image:
    """Manga comprida até o punho e a mão."""
    image, pen = layer()
    shoulder, elbow, hand = points
    pen.line((shoulder, elbow, hand), fill=sleeve[2], width=3, joint="curve")
    pen.line((shoulder[0], shoulder[1] + 1, elbow[0], elbow[1] + 1), fill=sleeve[1])
    pen.rectangle((hand[0] - 1, hand[1] - 1, hand[0] + 1, hand[1] + 1), fill=skin[3])
    pen.point((hand[0] + 1, hand[1] + 1), fill=skin[1])
    return outlined(image)


def draw(frame: int) -> Image.Image:
    reach, lean, elbow = MOVES[frame]
    parts, base, tones, _ = figurantes.load()
    person = dict(item.split("=") for item in PERSON.split())
    figure = figurantes.Figure(person, parts, figurantes.palette_of(person, base, tones))
    skin, shirt = ([f"#{tone}" for tone in tones[name]] for name in ("morena", "branco"))
    still = figure.upright("frente", ("braco_dobrado", "braco_dobrado"))
    for y in range(28, 39):  # saem os braços da dança: os do violinista entram depois
        for x in (*range(0, 10), *range(23, WIDTH)):
            still.putpixel((x, y), (0, 0, 0, 0))
    pen = ImageDraw.Draw(still)
    pen.line((10, 30, 10, 38), fill=LINE)
    pen.line((22, 30, 22, 38), fill=LINE)
    # colete aberto em V sobre a camisa
    for y in range(29, 39):
        opening = max(0, (35 - y) // 2)
        for x in range(11, 22):
            if abs(x - 16) >= opening:
                still.putpixel((x, y), tuple(bytes.fromhex((VEST[2] if x < 13 else VEST[1] if x < 19 else VEST[0])[1:]))
                               + (255,))
    pen.line((16, 36, 16, 38), fill=VEST[0])
    pen.point([(15, 36), (15, 38)], fill=WOOD[3])
    # chapéu de aba curta
    hat, pen = layer()
    pen.rounded_rectangle((10, 5, 22, 12), 3, fill=HAT[2])
    pen.line((12, 6, 17, 6), fill=HAT[3])
    pen.line((11, 7, 11, 9), fill=HAT[3])
    pen.line((22, 8, 22, 11), fill=HAT[1])
    pen.line((10, 10, 22, 10), fill=VEST[2])
    pen.line((10, 11, 22, 11), fill=VEST[1])
    pen.line((6, 12, 26, 12), fill=HAT[3])
    pen.line((7, 13, 25, 13), fill=HAT[1])
    still.alpha_composite(outlined(hat))

    image = Image.new("RGBA", (WIDTH, HEIGHT))
    for y in range(HEIGHT):  # balança da cintura para cima, com os pés no lugar
        image.paste(still.crop((0, y, WIDTH, y + 1)), (lean if y < 40 else 0, y))
    # o braço que segura vai por trás do violino; só a mão aparece no cabo
    image.alpha_composite(arm([(23 + lean, 31), (25 + lean, 38), (29, 35)], shirt, skin))
    violin, pen = layer()
    pen.line((25 + lean, 32, 30, 34), fill="#3a2030", width=2)
    pen.point([(30, 32), (31, 33)], fill=WOOD[2])
    pen.ellipse((14 + lean, 28, 20 + lean, 34), fill=WOOD[1])
    pen.ellipse((20 + lean, 29, 26 + lean, 35), fill=WOOD[1])
    pen.rectangle((19 + lean, 30, 21 + lean, 33), fill=WOOD[1])
    pen.line((15 + lean, 29, 19 + lean, 28), fill=WOOD[3])
    pen.line((16 + lean, 30, 19 + lean, 29), fill=WOOD[2])
    pen.line((21 + lean, 30, 24 + lean, 29), fill=WOOD[3])
    pen.line((22 + lean, 31, 25 + lean, 31), fill=WOOD[2])
    pen.line((15 + lean, 34, 19 + lean, 34), fill=WOOD[0])
    pen.line((21 + lean, 35, 25 + lean, 35), fill=WOOD[0])
    pen.line((16 + lean, 31, 28 + lean, 33), fill="#f3ead2")
    pen.point([(19 + lean, 30), (20 + lean, 33)], fill=LINE)
    image.alpha_composite(outlined(violin))
    grip, pen = layer()
    pen.rectangle((27, 34, 29, 35), fill=skin[3])
    pen.point((29, 35), fill=skin[1])
    image.alpha_composite(grip)
    # arco e braço que o puxa
    hand = (round(STRINGS[0] + lean - BOW[0] * reach), round(STRINGS[1] - BOW[1] * reach))
    bow, pen = layer()
    tip = (round(hand[0] + BOW[0] * BOW_LENGTH), round(hand[1] + BOW[1] * BOW_LENGTH))
    pen.line((*hand, *tip), fill="#fff3d0")
    image.alpha_composite(outlined(bow))
    image.alpha_composite(arm([(10 + lean, 31), elbow, hand], shirt, skin))
    return image


def main() -> None:
    sheet = Image.new("RGBA", (WIDTH * FRAMES, HEIGHT))
    for frame in range(FRAMES):
        sheet.paste(draw(frame), (frame * WIDTH, 0))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
