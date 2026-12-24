"""Gera a folha dos figurantes: pessoas sem nome, montadas por partes e paletas.

Uso, na raiz do projeto: python3 assets-src/sprites/figurantes/build.py
Folha: quadros de 32x56, uma pessoa por linha. Colunas:
  0-1 frente, 2-3 costas, 4-5 lado direito: parado e respiração
  6-7 costas dançando, 8-9 frente dançando: para a esquerda e para a direita da imagem
  10-13 caminhada para a direita (contato, passagem, contato, passagem)
  14-15 tirando foto para a direita: celular erguido e flash; 16 posando para a foto, com o braço para cima
  17-18 passos para baixo e 19-20 passos para cima; entre um passo e outro vai o quadro parado
  21-22 sentado de frente, 23-24 de costas, 25-26 para a direita: parado e respiração

As pessoas ficam em pessoas.txt e os desenhos em partes.txt. A leitura, o contorno e a respiração
são os de npcs/build.py; as partes comuns vêm de npcs/comum.txt e as pernas e braços de perfil,
da caminhada da Del, com outras cores.
"""
import sys
from pathlib import Path

from PIL import Image

SPRITES = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SPRITES / "npcs"))
from build import AXIS, HEIGHT, WIDTH, Pixels, breathe, outline, place, read  # noqa: E402

SOURCE_DIR = SPRITES / "figurantes"
OUTPUT = SPRITES.parents[1] / "public/assets/sprites/figurantes/figurantes-sheet.png"
COLUMNS = 27
Colors = dict[str, tuple[int, ...]]
Person = dict[str, str]

FABRIC = dict(zip("jJnNWwG", "7665zyy"))  # perna da Del -> calça e tênis
SKIN_LEG = dict(zip("jJnN", "sSdd"))
FAR = dict(zip("sSd876zyWw", "SdD765yxww"))  # braço e perna do lado de longe
SLEEVE = dict(zip("sSd", "321"))
CURL = [(0.4, 1.2, 1.0, 0.0, -1.0), (1.1, 0.2, -0.9, 0.5, -1.0), (0.6, -0.8, 0.3, -0.2, -1.1), (-0.9, 0.0, -0.4, -1.2, -0.4)]  # um cacho
SOFT_HAIR = ("afro", "coroa")  # sem linha escura entre o cabelo e a pele
AIMING_ARM = {  # braço esticado na altura do rosto e braço erguido em "V", os dois de perfil
    "mira": (15, 26, [".........ss", "......sssSS", "...ssssSSd.", ".sssSSSd...", ".sSSdd.....", "..dd......."]),
    "pose": (15, 18, [
        ".........s.s", ".........s.s", ".........sss", ".........sSd", ".........sSd", "........ssS.", "........sSd.",
        "........sSd.", ".......ssS..", ".......sSd..", ".......sSd..", "......ssSd..", ".ssssssSd...", ".sSSSSSd....", "..ddddd.....",
    ]),
}
SLEEVE_END = 19  # até que coluna a manga cobre esses braços
PHONE, PHONE_SCREEN, FLASH = (24, 22, 32, 255), (150, 206, 255, 255), (255, 255, 255, 255)
KNEE = 47  # sentado: última linha do colo; abaixo dela a perna é a de pé
SEATED_SHOE = 3  # sentado de lado: quanto a perna vai para a frente
STEPS = [  # pernas longe e perto, braços longe e perto, descida do corpo
    ("leg_back", "leg_front", "arm_front", "arm_back", 1),
    ("leg_swing", "leg_support", None, "arm_idle", 0),
    ("leg_front", "leg_back", None, "arm_front", 1),
    ("leg_support", "leg_swing", None, "arm_idle", 0),
]


def load() -> tuple[dict[str, Pixels], Colors, dict[str, list[str]], list[Person]]:
    parts, colors, _, _ = read("comum")
    own, own_colors, _, _ = read(str(SOURCE_DIR / "partes"))
    parts |= own
    side, _, _, _ = read(str(SPRITES / "del/del-side"))
    legs, _, _, _ = read(str(SPRITES / "del/del-right"))
    for name, pixels in {**side, "leg_idle": legs["legs"]}.items():
        parts[name] = {spot: key for spot, key in pixels.items() if key != "K"}
    parts["braco_erguido"] = place("braco_dobrado@0,-2", parts) | {(20, 30): "s", (21, 30): "S"}
    tones: dict[str, list[str]] = {}
    people: list[Person] = []
    for line in (SOURCE_DIR / "pessoas.txt").read_text(encoding="utf-8").splitlines():
        word, *rest = line.split() or ["#"]
        if word == "tom":
            tones[rest[0]] = rest[1:]
        elif word == "pessoa":
            people.append(dict(item.split("=") for item in rest))
    return parts, colors | own_colors, tones, people


def palette_of(person: Person, base: Colors, tones: dict[str, list[str]]) -> Colors:
    """Cada peça usa sempre as mesmas teclas; o tom escolhe as cores."""
    slots = {
        "pele": "DdSsm", "cabelo": "qHhg", "topo": "1234", "baixo": "5678",
        "calcado": "xyz", "acessorio": "abc", "estampa": "tuv",
    }
    palette = dict(base)
    for slot, keys in slots.items():
        if slot in person:
            for key, color in zip(keys, tones[person[slot].split(":")[-1]]):
                palette[key] = (*bytes.fromhex(color), 255)
    palette["n"] = palette["1"]
    palette["f"] = (*(channel + (255 - channel) * 2 // 5 for channel in palette["s"][:3]), 255)
    return palette


def shade_hair(pixels: Pixels) -> Pixels:
    """Dá luz às teclas l (liso) e o (enrolado): claro em cima à esquerda, sombra à direita e nas pontas."""
    spots = [spot for spot, key in pixels.items() if key in "lo"]
    if not spots:
        return pixels
    left, right = min(x for x, _ in spots), max(x for x, _ in spots)
    top, bottom = min(y for _, y in spots), max(y for _, y in spots)
    middle, half = (left + right) / 2, (right - left) / 2 + 0.5
    result = dict(pixels)
    for x, y in spots:
        u, v = (x - middle) / half, y - top
        if pixels[(x, y)] == "o":
            light = 1.8 - u * 0.8 - v / 11 + CURL[y % 4][(x + y // 4 * 3) % 5]
            result[(x, y)] = "qHhg"[max(0, min(3, round(light)))]
        else:
            shine = v - 3 + round(2 * u * u)
            if shine in (0, 1) and -0.8 < u < 0.65:
                key = "g" if shine == 0 and u < 0.35 else "h"
            elif u > 0.75 or (y > bottom - 2 and v > 8) or (v > 6 and x % 4 == 1):
                key = "q"
            else:
                key = "h" if u < -0.65 or (v > 6 and x % 4 == 3 and u < 0.3) else "H"
            result[(x, y)] = key
    return result


def printed(pixels: Pixels, pattern: str, phase: int = 0) -> Pixels:
    """Estampa sobre o tecido da roupa de cima."""
    def key_at(x: int, y: int, key: str) -> str:
        mark = {
            "listras": y % 3 == 0,
            "xadrez": y % 4 == 1 or x % 4 == 0,
            "flores": y % 3 == 0 and (x + phase + y // 3 * 2) % 4 == 0,
        }.get(pattern, False)
        return ("u" if key in "12" else "v") if mark and key in "1234" else key
    return {(x, y): key_at(x, y, key) for (x, y), key in pixels.items()}


def recolor(pixels: Pixels, keys: dict[str, str]) -> Pixels:
    return {spot: keys.get(key, key) for spot, key in pixels.items()}


def widen(pixels: Pixels, amount: int, side: bool) -> Pixels:
    """Alarga o corpo repetindo colunas: de frente, dos dois lados; de perfil, costas e depois barriga."""
    for turn in range(amount):
        grown: Pixels = {}
        for (x, y), key in pixels.items():
            if x <= 13 and not (side and turn):
                grown[(x - 1, y)] = key
            if x >= 19 and not (side and not turn):
                grown[(x + 1, y)] = key
            if 13 <= x <= 19 or side:
                grown.setdefault((x, y), key)
        pixels = grown
    return pixels


class Figure:
    """Uma pessoa e as suas vistas."""

    def __init__(self, person: Person, parts: dict[str, Pixels], palette: Colors) -> None:
        self.person, self.parts, self.palette = person, parts, palette
        self.body = person["corpo"]
        self.man = self.body == "m"
        self.drop, self.wide = int(person["desce"]), int(person.get("largo", 0))
        self.hair, self.top, self.bottom, self.shoes = (
            person[slot].split(":")[0] for slot in ("cabelo", "topo", "baixo", "calcado")
        )
        self.pattern = person.get("estampa", "").split(":")[0]
        self.hem = (self.drop + 1) // 2 if self.man else 0  # a bermuda acompanha a altura
        self.waist = (37 if self.man else 35) + self.drop

    def moved(self, pixels: Pixels, dx: int = 0, dy: int = 0) -> Pixels:
        return {(x + dx, y + dy): key for (x, y), key in pixels.items()}

    def paint(self, layers: list[tuple[Pixels, bool]]) -> Image.Image:
        figure: Pixels = {}
        for pixels, lined in layers:
            border = outline(pixels) if lined else pixels
            if self.hair in SOFT_HAIR and any(key in "qHhg" for key in pixels.values()):
                border = {spot: key for spot, key in border.items() if spot in pixels or spot not in figure}
            figure |= border
        image = Image.new("RGBA", (WIDTH, HEIGHT))
        for spot, key in figure.items():
            image.putpixel(spot, self.palette[key])  # fora do quadro dá erro, de propósito
        return image

    def head(self, view: str, dy: int) -> list[tuple[Pixels, bool]]:
        """Rosto, barba, cabelo e brinco. A parte _tras do cabelo é desenhada antes do corpo, por hair_back."""
        dy += -2 if self.man else 0
        face = self.parts[f"face_{self.body}" if view == "frente" else f"cabeca.{self.body}.{view}"]
        layers = [(self.moved(face, 0, dy), True)]
        extra = self.parts.get(f"{self.person.get('extra')}.{view}", {})
        if self.man:
            layers.append((self.moved(extra, 0, dy), False))
        for name in (f"{self.hair}.{view}", f"{self.hair}.{view}_cima"):
            if name in self.parts:
                layers.append((self.moved(shade_hair(self.parts[name]), 0, dy), self.hair != "careca"))
        if not self.man:
            layers.append((self.moved(extra, 0, dy), False))
        return layers

    def hair_back(self, view: str, dy: int) -> list[tuple[Pixels, bool]]:
        pixels = shade_hair(self.parts.get(f"{self.hair}.{view}_tras", {}))
        return [(self.moved(pixels, 0, dy - (2 if self.man else 0)), True)]

    def sleeve(self, arm: Pixels, start: int) -> Pixels:
        """Manga desenhada sobre o próprio braço, nas linhas de cima."""
        rows = {"camiseta": 6, "blusa": 5, "camisa": 7}.get(self.top, 0)
        cloth = {(x, y): SLEEVE.get(key, key) for (x, y), key in arm.items() if y < start + rows}
        hem = {spot: "2" if key == "3" else "1" for spot, key in cloth.items() if spot[1] == start + rows - 1}
        return arm | printed(cloth | hem, self.pattern, 1)

    def standing_arm(self) -> Pixels:
        arm = dict(self.parts[f"arm_{self.body}"])
        if self.top in ("camiseta", "camisa", "blusa"):
            arm |= printed(self.parts[f"sleeve_{self.body}"], self.pattern)
        return arm

    def dancing_arm(self, name: str) -> Pixels:
        arm = self.parts[name]
        if self.top in ("camiseta", "camisa", "blusa"):
            limit = 23 if name == "braco_alto" else 22
            cloth = {spot: SLEEVE.get(key, key) for spot, key in arm.items() if spot[0] <= limit}
            arm = arm | printed({spot: key for spot, key in cloth.items() if spot[1] < 34}, self.pattern)
        return self.moved(arm, 1, -1) if self.man else arm

    def lower_legs(self) -> tuple[Pixels, Pixels]:
        """Pernas e calçado de frente, separados."""
        part = self.parts
        if self.bottom in ("calca", "pantalona"):
            cloth = part["pants_m"] if self.man else part["pants_f"] | part["cuff_f"]
            legs = cloth if self.bottom == "calca" else part["pantalona.frente"]
        else:
            legs = part[f"skin_legs_{self.body}"]
        shoes = part["chinelo.m"] if self.shoes == "chinelo" else part[
            "sandals_f" if self.shoes == "sandalia" else f"shoes_{self.body}"
        ]
        # As meias da bermuda dos oito não combinam com chinelo; com tênis, ficam.
        bare = {spot: key for spot, key in legs.items() if not (self.shoes == "chinelo" and key in "wz")}
        return bare, shoes

    def torso(self, view: str, left: Pixels, right: Pixels, dy: int) -> Pixels:
        """Tronco, pescoço e os dois braços; o esquerdo é o desenho do direito, espelhado."""
        part = self.parts
        top = part["tee_m"] if (self.top, view) == ("camiseta", "frente") else part[f"{self.top}.{self.body}.{view}"]
        neck = self.moved(part["neck"], 0, -2 if self.man else 0) if view == "frente" else {}
        mirrored = place("~arm", {"arm": left})
        return self.moved(neck | right | mirrored | printed(top, self.pattern), 0, dy)

    def upright(self, view: str, arms: tuple[str, str] | None = None) -> Image.Image:
        """Frente ou costas, com os braços ao longo do corpo ou na posição da dança (esquerda, direita)."""
        part, drop = self.parts, self.drop
        bare, shoes = self.lower_legs()
        layers = [(shoes, True), (bare, True)] if self.bottom == "pantalona" else [(bare | shoes, True)]
        if self.bottom == "bermuda":
            layers.append((self.moved(part["shorts_m"], 0, self.hem), True))
        elif self.bottom == "short":
            layers.append((part["short.frente"], True))
        elif self.bottom in ("evase", "longa"):
            layers.append((self.moved(part[f"{self.bottom}.frente"], 0, drop), True))

        if arms:
            left, right = self.dancing_arm(arms[0]), self.dancing_arm(arms[1])
        else:
            left = right = self.standing_arm()
        layers.append((self.torso(view, left, right, drop), True))
        layers = [(widen(pixels, self.wide, False), lined) for pixels, lined in layers]
        if view == "costas":
            layers.append((self.moved(part["pescoco.costas"], 0, drop - (2 if self.man else 0)), False))
        behind = self.hair_back(view, drop)
        return self.paint([*behind, *layers, *self.head(view, drop)])

    def bare_below(self, lap: Pixels, side: bool) -> Pixels:
        """Colo do short e da bermuda: passada a barra, o tecido vira pele."""
        limit = {"short": 18 if side else 42, "bermuda": 21 if side else 44}.get(self.bottom)
        if limit is None:
            return lap
        skin = dict(zip("5678", "dSss"))
        result = {spot: skin[key] if key in skin and spot[not side] > limit else key for spot, key in lap.items()}
        return result | {spot: "5" for spot, key in lap.items() if spot[not side] == limit and key != "K"}

    def seated(self, view: str) -> Image.Image:
        """Sentado: os pés ficam na linha dos de pé, e o corpo desce até o colo."""
        dy = (4 if self.man else 5) + self.drop // 2  # todos no mesmo assento: sobra metade da diferença de altura
        part, skirt = self.parts, self.bottom in ("evase", "longa")
        if view == "lado":
            layers = self.seated_side(dy, skirt)
        else:
            bare, shoes = self.lower_legs()
            shins = {spot: key for spot, key in bare.items() if spot[1] > KNEE}
            layers = [(shoes, True), (shins, True)] if self.bottom == "pantalona" else [(shins | shoes, True)]
            if view == "frente":
                name = f"{self.bottom}.f" if skirt else f"colo.{self.body}"
                lap = self.bare_below(part[f"{name}.frente"], False)
                arm = self.sleeve(part[f"braco_sentado.{self.body}"], 29 if self.man else 30)
                hands = {spot: key for spot, key in arm.items() if spot[1] > (35 if self.man else 36)}
            else:  # as pernas ficam do outro lado do assento
                layers = [(recolor(pixels, FAR | dict(zip("yz", "xy"))), lined) for pixels, lined in layers]
                if self.bottom == "longa":
                    hem = {spot: key for spot, key in part["longa.f.frente"].items() if spot[1] > KNEE}
                    layers.append((recolor(hem, FAR), True))
                lap, hands = part["quadril.costas"], {}
                arm = {spot: key for spot, key in self.standing_arm().items() if spot[1] < 39}
            body = [(lap, True), (self.torso(view, arm, arm, dy), True)]
            # A blusa dos homens é comprida: de frente, o colo passa por cima dela, e as mãos, por cima do colo.
            layers += reversed(body) if self.man and view == "frente" else body
            layers.append((self.moved(hands | place("~arm", {"arm": hands}), 0, dy), True))
        layers = [(widen(pixels, self.wide, view == "lado"), lined) for pixels, lined in layers]
        if view == "costas":
            layers.append((self.moved(part["pescoco.costas"], 0, dy - (2 if self.man else 0)), False))
        return self.paint([*self.hair_back(view, dy), *layers, *self.head(view, dy)])

    def seated_side(self, dy: int, skirt: bool) -> list[tuple[Pixels, bool]]:
        part = self.parts
        # Só a perna de perto; a de longe é a mesma, recuada e na sombra.
        leg = {spot: key for spot, key in self.side_leg("leg_idle", False).items() if spot[0] > 13 and spot[1] > KNEE}
        near = self.moved(leg, SEATED_SHOE)
        layers = [(near, True)]
        if self.bottom != "longa":  # a saia comprida esconde a perna de longe
            layers.insert(0, (recolor(self.moved(near, -3), FAR), True))
        if self.bottom == "pantalona":
            layers.append((part["barra_larga.lado"], True))
        name = f"{self.bottom}.f" if skirt else "colo"
        layers.append((self.bare_below(part[f"{name}.lado"], True), True))
        top = printed(part[f"{self.top}.{self.body}.lado"], self.pattern, 1)
        layers.append((self.moved(top, 0, dy), True))
        layers.append((self.moved(self.sleeve(part["braco_sentado.lado"], 31), 0, dy - (1 if self.man else 0)), True))
        return layers

    def side_leg(self, name: str, far: bool) -> Pixels:
        leg = self.parts[name]
        shoe = {spot for spot, key in leg.items() if key in "WwG"}
        limit = {"bermuda": 45 + self.hem, "short": 43}.get(self.bottom, HEIGHT if self.bottom == "calca" else 0)
        result: Pixels = {}
        for (x, y), key in leg.items():
            if (x, y) in shoe and self.shoes in ("sandalia", "chinelo"):
                result[(x, y)] = {"W": "S", "w": "x", "G": "x"}[key]
            elif (x, y) in shoe or y < limit:
                result[(x, y)] = "5" if limit < HEIGHT and y == limit - 1 else FABRIC[key]
            elif key == "N" and self.shoes == "sandalia":
                result[(x, y)] = "z"
            else:
                result[(x, y)] = SKIN_LEG[key]
        return recolor(result, FAR) if far else result

    def raised_arm(self, name: str) -> Pixels:
        left, top, rows = AIMING_ARM[name]
        arm = {(left + x, top + y): key for y, row in enumerate(rows) for x, key in enumerate(row) if key != "."}
        if self.top in ("camiseta", "camisa", "blusa"):
            cloth = {spot: SLEEVE[key] for spot, key in arm.items() if spot[0] <= SLEEVE_END and spot[1] > 25}
            arm |= printed(cloth, self.pattern, 1)
        return arm

    def profile(self, step: int | None = None, raised: str | None = None) -> Image.Image:
        """Lado direito: parado, com um braço erguido ou em um dos quatro quadros da caminhada."""
        part = self.parts
        if step is None:
            legs, far_arm, near_arm, down = [self.side_leg("leg_idle", False)], None, "arm_idle", 0
        else:
            far, near, far_arm, near_arm, down = STEPS[step]
            legs = [self.side_leg(far, True), self.side_leg(near, False)]
        dy = self.drop + down
        if self.bottom == "pantalona":
            legs.append(part["pantalona.lado"])

        def arm(name: str) -> Pixels:
            return self.moved(self.sleeve(part[name], 31), 0, dy - (1 if self.man else 0))

        layers = [(leg, True) for leg in legs]
        if self.bottom in ("evase", "longa"):
            layers.append((self.moved(part[f"{self.bottom}.lado"], 0, dy), True))
        if far_arm:
            layers.append((recolor(arm(far_arm), FAR | dict(zip("321", "211"))), True))
        top = printed(part[f"{self.top}.{self.body}.lado"], self.pattern, 1)
        near = self.moved(self.raised_arm(raised), 0, dy - (1 if self.man else 0)) if raised else arm(near_arm)
        layers.append((self.moved(top, 0, dy), True))
        if not raised:
            layers.append((near, True))
        layers = [(widen(pixels, self.wide, True), lined) for pixels, lined in layers]
        # O braço erguido passa na frente do rosto e do cabelo.
        front = [(near, True)] if raised else []
        return self.paint([*self.hair_back("lado", dy), *layers, *self.head("lado", dy), *front])

    def photo(self, has_flash: bool) -> Image.Image:
        image = self.profile(raised="mira")
        top = 20 + self.drop - (1 if self.man else 0)
        for y in range(top, top + 8):
            image.putpixel((26, y), PHONE_SCREEN if top < y < top + 7 else PHONE)
            image.putpixel((27, y), PHONE)
        if has_flash:
            for dx, dy in ((0, 0), (1, 0), (2, 0), (0, -1), (0, 1), (1, -1), (1, 1), (1, -2), (1, 2), (3, 0)):
                image.putpixel((28 + dx, top + 2 + dy), FLASH)
        return image

    def step_forward(self, view: str, side: int) -> Image.Image:
        """Passo para baixo ou para cima: um pé sai do chão, e o corpo desce 1 px."""
        still = self.upright(view)
        result = Image.new("RGBA", still.size)
        knee = 48
        result.paste(still.crop((0, 0, WIDTH, knee - 1)), (0, 1))
        if self.bottom == "longa":  # a saia comprida esconde os pés
            result.paste(still.crop((0, knee, WIDTH, HEIGHT)), (0, knee))
            return result
        half = (0, AXIS) if side < 0 else (AXIS + 1, WIDTH)
        other = (AXIS, WIDTH) if side < 0 else (0, AXIS + 1)
        result.paste(still.crop((other[0], knee, other[1], HEIGHT)), (other[0], knee))
        lifted = still.crop((half[0], knee + 2, half[1], HEIGHT))
        result.paste(lifted, (half[0], knee))
        return result

    def dance(self, view: str, way: int) -> Image.Image:
        """Balanço: os pés ficam, o joelho dobra e o corpo vai 2 px para um lado."""
        lean, other = ("braco_alto" if self.person["danca"] == "alto" else "braco_erguido", "braco_dobrado")
        still = self.upright(view, (lean, other) if way < 0 else (other, lean))
        result = Image.new("RGBA", still.size)
        for y in range(HEIGHT):
            # O corpo desce 1 px: a linha 46, no joelho, é a que some.
            source = y if y > 46 else y - 1
            shift = 0 if y >= 49 else 1 if y >= 44 else 2
            if source >= 0:
                result.paste(still.crop((0, source, WIDTH, source + 1)), (shift * way, y))
        return result


def frames(figure: Figure) -> list[Image.Image]:
    result = []
    for still in (figure.upright("frente"), figure.upright("costas"), figure.profile()):
        result += [still, breathe(still, figure.waist)]
    result += [figure.dance(view, way) for view in ("costas", "frente") for way in (-1, 1)]
    result += [figure.profile(step) for step in range(len(STEPS))]
    result += [figure.photo(False), figure.photo(True), figure.profile(raised="pose")]
    result += [figure.step_forward(view, side) for view in ("frente", "costas") for side in (-1, 1)]
    for view in ("frente", "costas", "lado"):
        still = figure.seated(view)
        result += [still, breathe(still, (41 if figure.man else 40) + figure.drop // 2)]
    return result


def main() -> None:
    parts, base, tones, people = load()
    sheet = Image.new("RGBA", (WIDTH * COLUMNS, HEIGHT * len(people)))
    for row, person in enumerate(people):
        figure = Figure(person, parts, palette_of(person, base, tones))
        for column, image in enumerate(frames(figure)):
            sheet.paste(image, (column * WIDTH, row * HEIGHT))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
