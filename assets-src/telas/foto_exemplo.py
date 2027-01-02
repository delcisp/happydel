"""Foto de exemplo da missão dos amigos: a Del e os quatro no Largo, com os desenhos do próprio jogo.

Uso, na raiz do projeto: python3 assets-src/telas/foto_exemplo.py
Quando a foto de verdade chegar, ela entra no lugar de public/assets/ui/foto-amigos.png.
"""
import json
from pathlib import Path

from PIL import Image

PUBLIC = Path("public/assets")
SAIDA = PUBLIC / "ui/foto-amigos.png"
QUADRO = (32, 56)
PES = (16, 55)
LARGURA, ALTURA = 128, 96  # em pixels do mapa; a imagem sai 4 vezes maior
ESCALA = 4
# Como FRIEND_SPOTS e SEAT_ABOVE, em src/config/photo.ts: (folha, linha, x, y), de trás para a frente
GENTE = [("npcs/npcs", 2, -11, -28), ("npcs/npcs", 3, 11, -28),
         ("sentados/sentados", 1, -21, -8), ("sentados/sentados", 2, 21, -8), ("sentados/sentados", 0, 0, -8)]
LUZ = (255, 236, 214)

mapa = json.loads((PUBLIC / "maps/largo.tmj").read_text())
camadas = {camada["name"]: camada["objects"] for camada in mapa["layers"]}
lugar = next(ponto for ponto in camadas["pontos"] if ponto["name"] == "foto")
centro, pe = round(lugar["x"]), round(lugar["y"])
canto = (centro - LARGURA // 2, pe + 10 - ALTURA)

cena = Image.open(PUBLIC / "maps/largo-fundo.png").convert("RGBA").crop(
    (*canto, canto[0] + LARGURA, canto[1] + ALTURA))
folha = Image.open(PUBLIC / "maps/largo-objetos.png").convert("RGBA")
recortes = json.loads((PUBLIC / "maps/largo-objetos.json").read_text())["frames"]
if isinstance(recortes, list):
    recortes = {recorte["filename"]: recorte for recorte in recortes}


def cola(desenho, x, y):
    camada = Image.new("RGBA", cena.size)
    camada.paste(desenho, (round(x) - canto[0], round(y) - canto[1]))
    cena.alpha_composite(camada)


def pessoa(arquivo, linha, x, y):
    folha_dela = Image.open(PUBLIC / arquivo).convert("RGBA")
    largura, altura = QUADRO
    quadro = folha_dela.crop((0, linha * altura, largura, (linha + 1) * altura))
    luz = Image.merge("RGBA", [
        canal.point(lambda valor, luz=luz: valor * luz // 255)
        for canal, luz in zip(quadro.split(), (*LUZ, 255))])
    cola(luz, x - PES[0], y - PES[1])


pes_do_banco = pe - 10


def objetos(na_frente):
    for objeto in camadas["objetos"]:
        recorte = recortes.get(objeto["name"])
        base = objeto["y"] + objeto["height"]
        if recorte and (base > pes_do_banco - 4) == na_frente and base <= pe:
            area = recorte["frame"]
            cola(folha.crop((area["x"], area["y"], area["x"] + area["w"], area["y"] + area["h"])),
                 objeto["x"], objeto["y"])


objetos(False)
for nome, linha, x, y in GENTE[:2]:
    pessoa(f"sprites/{nome}-sheet.png", linha, centro + x, pe + y)
objetos(True)
for nome, linha, x, y in GENTE[2:]:
    pessoa(f"sprites/{nome}-sheet.png", linha, centro + x, pe + y)

cena.convert("RGB").resize((LARGURA * ESCALA, ALTURA * ESCALA), Image.NEAREST).save(SAIDA, optimize=True)
print(SAIDA, SAIDA.stat().st_size)
