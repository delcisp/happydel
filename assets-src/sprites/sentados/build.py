"""A Del e os quatro amigos sentados de frente, para a foto no banco.

Sai dos desenhos de pé, sem redesenhar ninguém: o corpo desce, as coxas encurtam e as canelas ficam no
lugar. Uma linha por pessoa (Del e depois os amigos na ordem de src/data/npcs.ts); colunas: parado e respiração.
"""
from pathlib import Path

from PIL import Image

SPRITES = Path(__file__).resolve().parents[3] / "public/assets/sprites"
LARG, ALTO = 32, 56
DESCE = 5
MAOS = 45  # até que linha vão as mãos, a bolsa e o cabelo, ao lado do colo
# Até que linha o corpo desce por cima das pernas: a calça da Del dobra no quadril, e saia e bermuda
# cobrem o colo até a barra. Depois, as colunas do colo.
COLO = [(40, 11, 21), (44, 10, 22), (46, 10, 22), (45, 9, 22), (45, 11, 21)]


def sentado(de_pe, colo):
    ate, esq, dir_ = colo
    canela = ate + DESCE
    corpo = de_pe.crop((0, 0, LARG, max(ate, MAOS)))
    corpo.paste((0, 0, 0, 0), (esq, ate, dir_ + 1, corpo.height))
    im = Image.new("RGBA", (LARG, ALTO))
    im.paste(de_pe.crop((0, canela, LARG, ALTO)), (0, canela))
    im.alpha_composite(corpo, (0, DESCE))
    px = im.load()
    for x in range(esq, dir_ + 1):  # a sombra do colo na canela
        r, g, b, a = px[x, canela]
        px[x, canela] = (r * 3 // 4, g * 3 // 4, b * 3 // 4, a)
    return im


def main():
    dela = Image.open(SPRITES / "del/del-sheet.png").convert("RGBA")
    npcs = Image.open(SPRITES / "npcs/npcs-sheet.png").convert("RGBA")
    linhas = [(dela, 0)] + [(npcs, linha) for linha in range(4)]
    folha = Image.new("RGBA", (LARG * 2, ALTO * len(linhas)))
    for n, (fonte, linha) in enumerate(linhas):
        for coluna in range(2):
            quadro = fonte.crop((coluna * LARG, linha * ALTO, (coluna + 1) * LARG, (linha + 1) * ALTO))
            folha.paste(sentado(quadro, COLO[n]), (coluna * LARG, n * ALTO))
    destino = SPRITES / "sentados/sentados-sheet.png"
    destino.parent.mkdir(parents=True, exist_ok=True)
    folha.save(destino, optimize=True)


if __name__ == "__main__":
    main()
