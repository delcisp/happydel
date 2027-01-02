"""Pinta o mapa: fundo, atlas de objetos e mapa de luz. Precisa de Pillow e numpy.

A noite e as poças de luz já saem na imagem. As peças vêm de assets-src/tilesets/arte/.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

import largo_dados as d

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "assets-src/tilesets/arte"))

import barracas_lado  # noqa: E402
import costas  # noqa: E402
import lado  # noqa: E402
import luz  # noqa: E402
import monumento  # noqa: E402
import obras  # noqa: E402
import pisos  # noqa: E402
import praca  # noqa: E402
import teatro  # noqa: E402
from base import T, rgba  # noqa: E402

MAPAS = RAIZ / "public/assets/maps"
GX0, GY0, GX1, GY1 = d.RECORTE
W, H = GX1 - GX0, GY1 - GY0
LARG, ALT = W * T, H * T
SOMBRA = rgba("#1b1a45", 105)
ATLAS_LARG = 1024
CELULA_LUZ = 8

NOITE = np.array(rgba(luz.NOITE)[:3], np.float32)
# degraus de cada cor de luz, da borda para o centro da poça
CORES = {
    "quente": luz.DEGRAUS,
    "rosa": ((1.0, "#a886c6"), (.76, "#d888bc"), (.5, "#ff96c0")),
    "branca": luz.BRANCA,
}


POSTES = {"lanterna": praca.poste, "curvo": praca.poste_curvo, "branco": praca.poste_branco}
BRACO = 1.25  # do pé do poste curvo até a lanterna, em metros


def px(gx, gy):
    return round((gx - GX0) * T), round((gy - GY0) * T)


def retangulos(grade):
    """Junta os blocos marcados no menor número prático de retângulos (x, y, largura, altura)."""
    livre = grade.copy()
    saida = []
    for y in range(H):
        for x in range(W):
            if not livre[y, x]:
                continue
            x1 = x
            while x1 < W and livre[y, x1]:
                x1 += 1
            y1 = y + 1
            while y1 < H and livre[y1, x:x1].all():
                y1 += 1
            livre[y:y1, x:x1] = False
            saida.append((x, y, x1 - x, y1 - y))
    return saida


# --- Chão ------------------------------------------------------------------------
def na_praca(gx, gy, folga=0):
    """Dentro da oval das ondas, aumentada de `folga` metros."""
    (cx, cy), (a, b), n = d.PRACA["centro"], d.PRACA["raio"], d.PRACA["expoente"]
    return np.abs((gx - cx) / (a + folga)) ** n + np.abs((gy - cy) / (b + folga)) ** n <= 1


TIPOS = ["lote", "rua", "faixa", "calcada", "pedra", "terraco", "borda", "onda"]


def tipos_do_chao(margem):
    """Índice em TIPOS de cada pixel, com `margem` px a mais em volta."""
    y, x = np.mgrid[-margem:ALT + margem, -margem:LARG + margem].astype(np.float32)
    gx, gy = np.clip(GX0 + (x + .5) / T, GX0, GX1 - .01), np.clip(GY0 + (y + .5) / T, GY0, GY1 - .01)
    tipos = np.zeros(gx.shape, np.uint8)
    for nome, (x0, y0, x1, y1), _ in d.CHAO:
        tipos[(gx >= x0) & (gx < x1) & (gy >= y0) & (gy < y1)] = TIPOS.index(nome)
    borda_x, borda_y = zip(*d.BORDA_CALCADA_TEATRO)
    tipos[(gx >= np.interp(gy, borda_y, borda_x)) & (gx < -30) & (gy < 44)] = TIPOS.index("calcada")
    tipos[na_praca(gx, gy, d.PRACA["borda"])] = TIPOS.index("borda")
    tipos[na_praca(gx, gy)] = TIPOS.index("onda")
    (mx, my), raio = d.PISO_MONUMENTO["centro"], d.PISO_MONUMENTO["raio"]
    tipos[np.hypot(gx - mx, gy - my) <= raio] = TIPOS.index("borda")
    return tipos


def chao():
    m = 6
    tipos = tipos_do_chao(m)
    meio = tipos[m:-m, m:-m]
    tiles = pisos.tiles()
    ordem = {k: i for i, k in enumerate(tiles)}
    folha = np.stack([np.asarray(im.convert("RGB")) for im in tiles.values()])
    ys, xs = np.mgrid[0:ALT, 0:LARG]
    im = np.zeros((ALT, LARG, 3), np.uint8)
    for i, tipo in enumerate(TIPOS[1:], 1):
        onde = meio == i
        grade = np.array([[ordem[pisos.chave(tipo, gx, gy)] for gx in range(GX0, GX1)] for gy in range(GY0, GY1)])
        y, x = ys[onde], xs[onde]
        im[onde] = folha[grade[y // T, x // T], y % T, x % T]

    def perto(mapa, dx, dy):
        return mapa[m + dy:m + dy + ALT, m + dx:m + dx + LARG]

    rua = (tipos == TIPOS.index("rua")) | (tipos == TIPOS.index("faixa"))
    lote = tipos == TIPOS.index("lote")
    na_rua = perto(rua, 0, 0)
    passeio = ~na_rua & ~perto(lote, 0, 0)

    def pinta(onde, cor):
        im[onde] = rgba(cor)[:3]

    # sombra do meio-fio na rua
    alto = ~(rua | lote)
    pinta(na_rua & (perto(alto, 0, -2) | perto(alto, -2, 0) | perto(alto, 2, 0)), "#53506a")
    # contorno das ondas e do friso
    for tipo, cor in (("borda", "#8a8280"), ("onda", "#6c7280")):
        fora = tipos != TIPOS.index(tipo)
        pinta((meio == TIPOS.index(tipo)) & (perto(fora, 2, 0) | perto(fora, -2, 0) | perto(fora, 0, 2)
                                             | perto(fora, 0, -2)), cor)
    # emenda entre a calçada e o granito
    pedra = tipos == TIPOS.index("pedra")
    pinta((meio == TIPOS.index("calcada")) & (perto(pedra, -1, 0) | perto(pedra, 1, 0) | perto(pedra, 0, -1)
                                              | perto(pedra, 0, 1)), "#6d727f")
    # quina clara, com junta a cada metro, e face virada para o jogador
    deitada = perto(rua, 0, 5) | perto(rua, 0, -3)
    junta = np.where(deitada, xs, ys) % T == 0
    quina = passeio & (deitada | perto(rua, 3, 0) | perto(rua, -3, 0))
    pinta(quina & ~junta, "#c9c2b8")
    pinta(quina & junta, "#8b8788")
    pinta(passeio & perto(rua, 0, 4), "#8b8788")
    pinta(passeio & perto(rua, 0, 1), "#6d6a78")
    cena = Image.fromarray(im).convert("RGBA")
    # terreno sem acesso, só onde não há prédio
    vazio = perto(lote, 0, 0)[::T, ::T].copy()
    for (x0, y0, x1, y1), *_ in list(d.PREDIOS.values()) + [(d.PAROQUIA["lote"],)]:
        vazio[y0 - GY0:y1 - GY0, x0 - GX0:x1 - GX0] = False
    for x, y, larg, alt in retangulos(vazio):
        cena.paste(obras.lote(larg, alt).im, (x * T, y * T))
    return cena


# --- Peças -----------------------------------------------------------------------
def bolas():
    return [(x + px_ * i, y + py * i) for (x, y), (px_, py), n, _ in d.BOLAS for i in range(n)]


def postes():
    """(x, y, modelo) de cada poste; sem modelo, é o de lanterna."""
    return [(x, y, *(modelo or ("lanterna",))) for x, y, *modelo in d.POSTES_OSM + d.POSTES_EXTRAS]


def canto(ret):
    """Ponto do pé de uma peça de retângulo."""
    return ret[0], ret[3]


def do_retangulo(faz, ret):
    x0, y0, x1, y1 = ret
    return faz(x1 - x0, y1 - y0), *canto(ret)


def sobe(peca, ret):
    """A peça horizontal passa do bloco para cima: a Del pode ficar atrás dela."""
    x0, y0, x1, y1 = ret
    return x1 - x0 > y1 - y0 and peca.pe[1] > (y1 - y0) * T


def cercas():
    """(retângulo, peça, x, y) de muros e grades."""
    tx0, _, tx1, ty1 = d.TEATRO["portico"]
    for faz, lista in ((obras.muro, d.MUROS), (obras.grade, d.GRADES + [((tx0, ty1, tx1, ty1 + 1), "")])):
        for ret, _ in lista:
            yield ret, *do_retangulo(faz, ret)


def rasteiras():
    """O que fica no nível do chão e recebe sombra."""
    yield teatro.calcada()
    yield teatro.frente(), teatro.FRENTE[0], teatro.FRENTE[3]
    yield monumento.degraus(), *canto(d.MONUMENTO)
    yield praca.estojo(), *d.ESTOJO


def na_costa_azevedo(x0, y0):
    """Fileira de baixo, vista por trás."""
    return y0 >= 114 and x0 < 35


def edificios():
    for nome, (ret, altura, cor, moldura, telhado, _) in d.PREDIOS.items():
        x0, y0, x1, y1 = ret
        esquerda = x0 == GX0 and y0 < 100  # Rua José Clemente
        # janelas na parede sul só na esquina; na borda do mapa elas olhariam para o jogador
        ponta = y1 < GY1 and not any(o[0] == x0 and 0 <= o[1] - y1 <= 2 for o, *_ in d.PREDIOS.values())
        if nome == "manauara_house":
            peca = lado.manauara_lado(x1 - x0, y1 - y0)
        elif nome == "tambaqui_de_boa":
            peca = lado.tambaqui_lado(x1 - x0, y1 - y0)
        elif esquerda and nome.startswith("bar_"):
            patio = 5 * T if y0 == 7 else 0  # o prédio não passa por cima da Rua Barroso
            peca = lado.bar_lado(nome, x1 - x0, y1 - y0, altura, cor, moldura, telhado, ponta, patio)
        elif esquerda or x0 == d.PAROQUIA["lote"][0]:  # de frente para o Largo
            peca = lado.casarao_lado(nome, x1 - x0, y1 - y0, altura, cor, moldura, telhado, ponta, esquerda)
        else:  # Rua Costa Azevedo
            peca = costas.casa(nome, x1 - x0, y1 - y0, cor, moldura, telhado)
        yield peca, *canto(ret)
    yield lado.paroquia_lado(), *canto(d.PAROQUIA["lote"])
    for lado_, (x0, _, _, y1) in zip((-1, 1), d.PORTICOS_LATERAIS):
        yield teatro.portico_lateral(lado_), x0, y1
    yield teatro.teatro(), d.TEATRO["corpo"][0], d.TEATRO["portico"][3]


def em_pe():
    """Fundo com altura, que a Del nunca passa por trás."""
    yield from edificios()
    for ret, *item in cercas():
        if not sobe(item[0], ret):
            yield tuple(item)
    for x, y in d.REFLETORES + d.REFLETORES_JARDIM:
        yield obras.refletor(), x + .5, y + 1


def acesa(gx, gy):
    """A árvore deste lugar tem luzinhas?"""
    return d.LUZINHAS and (gx, gy) in d.ARVORES_COM_LUZINHAS


def contornaveis():
    """(nome, peça, x, y) de cada objeto que a Del contorna."""
    for i, (gx, gy, tam) in enumerate(d.ARVORES_OSM):
        peca = praca.arvore(i, acesa(gx, gy)) if tam == 1 else obras.arvore_grande(i)
        yield "arvore", peca, gx + .5, gy + 1
    for nome, faz, lista in (
        ("lixeira", praca.lixeira, d.LIXEIRAS_OSM),
        ("planta", obras.planta, d.PLANTAS), ("bola", obras.bola, bolas()),
    ):
        peca = faz()
        for gx, gy in lista:
            yield nome, peca, gx + .5, gy + 1
    for gx, gy, modelo in postes():
        yield "poste", POSTES[modelo](), gx + .5, gy + 1
    for gx, gy, vira in d.BANCOS_OSM:
        yield "banco", praca.banco(vira), gx + .5, gy + 1
    yield "banco", praca.banco_da_foto(), d.BANCO_DA_FOTO[0] + .5, d.BANCO_DA_FOTO[1] + 1
    yield "telescopio", praca.telescopio(), d.TELESCOPIO[0] + .5, d.TELESCOPIO[1] + 1
    for ret, _ in d.QUIOSQUES:
        yield "quiosque", *do_retangulo(obras.quiosque, ret)
    for x, y in d.MESAS_TAMBAQUI + d.MESAS_BARES:
        yield "mesa_guarda_sol", obras.mesa_guarda_sol(), x, y + 1
    for i, (x, y) in enumerate(d.MESAS_MADEIRA):
        yield "mesa_madeira", praca.mesa_madeira(i), x, y + 1
    for ret, *item in cercas():
        if sobe(item[0], ret):
            yield "cerca", *item
    for nome, ((x0, y0, x1, _), _, cor, moldura, *_) in d.PREDIOS.items():
        if na_costa_azevedo(x0, y0):
            yield "beira", costas.beira(nome, x1 - x0, cor, moldura), x0, y0
    for nome, faz in barracas_lado.BARRACAS_LADO.items():
        (x0, y1), (fundo, frente) = canto(d.BARRACAS[nome]), faz()
        yield f"{nome}_fundo", fundo, x0, y1 - 1  # quem vende fica entre o fundo e o balcão
        yield nome, frente, x0, y1
    yield "palco", obras.palco(), *canto(d.PALCO)
    yield "mesa_amigos", praca.mesa_amigos(), *canto(d.MESA_AMIGOS)
    yield "monumento", monumento.monumento(), d.MONUMENTO[0], d.FRENTE_BACIA


# --- Luz -------------------------------------------------------------------------
def pocas_de_porta(peca, x, y):
    """Uma poça por vão aceso no térreo, achada no brilho da peça."""
    if peca.focos is not None:
        yield from ((x + dx, y + dy, rx, ry) for dx, dy, rx, ry in peca.focos)
        return
    na_calcada = any(x0 <= x + 1 < x1 and y0 <= y < y1 for _, (x0, y0, x1, y1), _ in d.CHAO)
    dy, ry = (.3, 2.4) if na_calcada else (-.7, 1.3)  # sem calçada na frente, a luz fica na parede
    if peca.brilho is None:
        return
    acesas = np.asarray(peca.brilho)[:, :, 3][max(0, peca.pe[1] - 4 * T):peca.pe[1]].any(0)
    colunas = np.flatnonzero(acesas)
    if len(colunas):
        for vao in np.split(colunas, np.flatnonzero(np.diff(colunas) > 8) + 1):
            yield x + (vao.mean() - peca.pe[0]) / T, y + dy, 2.6, ry


def focos(casas):
    """Poças de luz por cor, em metros: (x, y, raio x, raio y)."""
    quente = [(x + .5 + BRACO * (modelo == "curvo"), y + .6, 7, 5.6) for x, y, modelo in postes() if modelo != "branco"]
    branca = [(x + .5, y + .6, 7.6, 6) for x, y, modelo in postes() if modelo == "branco"]
    # do lado do balcão: à direita nas da Rua José Clemente e à esquerda nas da Rua 10 de Julho
    quente += [(x1 + 1 if x0 < 0 else x0 - 1, y1 - 1, 6, 5) for x0, _, x1, y1 in d.BARRACAS.values()]
    for casa in casas:
        quente += pocas_de_porta(*casa)
    quente += [((x0 + x1) / 2, y1 + .4, max(2.8, (x1 - x0) / 2 + 1), 2.6) for (x0, _, x1, y1), _ in d.QUIOSQUES]
    quente += [(x + .5, y - .5, 6.5, 4) for x, y in d.REFLETORES_JARDIM]
    quente += [(x + 1, y + .8, 3.2, 2.8) for x, y in d.MESAS_TAMBAQUI + d.MESAS_BARES]
    quente += [(x + 1, y + .6, 2.6, 2.2) for x, y in d.MESAS_MADEIRA]
    quente += [(-5.5, 9.8, 3.4, 2.4), (11.5, 9.8, 3.4, 2.4)]  # janelas das alas do Teatro
    quente += [d.LUZ_VIOLINISTA]
    quente += [(x + .5, y + 1.1, 2.9, 1.9) for x, y, _ in d.ARVORES_OSM if acesa(x, y)]
    x0, y0, x1, y1 = d.MONUMENTO
    quente += [((x0 + x1) / 2, y1 + .5, 7, 3.6)]
    x0, y0, x1, y1 = d.PALCO
    largura = x1 - x0
    quente += [(x1 - 2.8, y1 + 8.5, 3.6, 2.9)]
    rosa = [(x1 - 3.6, y1 + 3, 5.4, 4.4), (x0, y1 + 9, 4.2, 3.2), (x0 + largura / 2, y0 + 2.5, 4, 3.4)]
    return {"quente": quente, "rosa": rosa, "branca": branca}


def soma_focos(lista, x0=0, y0=0, larg=LARG, alt=ALT):
    """Força somada das poças em cada pixel do recorte. Poças vizinhas se fundem."""
    soma = np.zeros((alt, larg), np.float32)
    for gx, gy, rx, ry in lista:
        cx, cy, rx, ry = (gx - GX0) * T - x0, (gy - GY0) * T - y0, rx * T, ry * T
        xa, xb = max(0, int(cx - 3.5 * rx)), min(larg, int(cx + 3.5 * rx))
        ya, yb = max(0, int(cy - 3.5 * ry)), min(alt, int(cy + 3.5 * ry))
        if xa < xb and ya < yb:
            dx = ((np.arange(xa, xb, dtype=np.float32) - cx) / rx) ** 2
            dy = ((np.arange(ya, yb, dtype=np.float32) - cy) / ry) ** 2
            soma[ya:yb, xa:xb] += 1 / (dy[:, None] + dx[None] + .01) ** 2
    return soma


def distancia(soma):
    return np.maximum(soma, 1e-6) ** -.25


def refletores_nas_fachadas(casas):
    """Luz que sobe pelas fachadas, por cor: pega só no prédio, não no chão em volta."""
    parede = Image.new("L", (LARG, ALT))
    for peca, gx, gy in casas:
        x, y = px(gx, gy)
        parede.paste(255, (x - peca.pe[0], y - peca.pe[1]), peca.im.getchannel("A"))
    parede = np.asarray(parede) > 0
    return {"quente": soma_focos(teatro.luzes_teatro() + lado.luzes_paroquia()) * parede,
            "branca": soma_focos(lado.luzes_altas_paroquia()) * parede}


def em_degraus(somas, x0=0, y0=0):
    """Cor que multiplica a cena: degraus com uma faixa curta em xadrez entre eles."""
    alt, larg = somas["quente"].shape
    y, x = np.ogrid[y0:y0 + alt, x0:x0 + larg]
    xadrez = ((x + y) % 2 - .5).astype(np.float32) * .035
    saida = np.empty((alt, larg, 3), np.uint8)
    saida[:] = NOITE
    dists, tons = [], []
    for nome, soma in somas.items():
        dist, tom_da_poca = distancia(soma) + xadrez, saida.copy()
        for raio, tom in CORES[nome]:
            tom_da_poca[dist <= raio] = rgba(tom)[:3]
        dists.append(dist)
        tons.append(tom_da_poca)
    # onde duas cores se encontram vale a mais forte, com uma faixa de mistura no meio
    dists, tons = np.stack(dists), np.stack(tons)
    ordem = np.argsort(dists, 0, "stable")[:2]
    (perto, segunda), (tom_perto, tom_segunda) = (np.take_along_axis(dists, ordem, 0),
                                                  np.take_along_axis(tons, ordem[..., None], 0))
    mistura = (segunda - perto < .12) & (segunda <= 1)
    tom_perto[mistura] = (tom_perto[mistura] / 2 + tom_segunda[mistura] / 2).round()
    return tom_perto


def lisa(somas):
    """A mesma luz sem degraus, 1 px a cada 8, para pintar a Del."""
    meio = slice(CELULA_LUZ // 2, None, CELULA_LUZ)
    total, pesos = 0, 0
    for nome, soma in somas.items():
        raios = [.38, .63, .88, 1.15]
        tons = [rgba(tom)[:3] for _, tom in reversed(CORES[nome])] + [NOITE]
        dist = distancia(soma[meio, meio])
        peso = np.clip((1.15 - dist) / .77, 0, 1)[:, :, None] + 1e-6
        total = total + peso * np.stack([np.interp(dist, raios, [t[k] for t in tons]) for k in range(3)], 2)
        pesos = pesos + peso
    saida = total / pesos
    return Image.fromarray(saida.round().astype(np.uint8))


def acende(im, brilho, cor):
    """Multiplica a imagem pela luz e põe por cima o que tem luz própria."""
    dados = np.asarray(im.convert("RGBA")).copy()
    dados[:, :, :3] = (dados[:, :, :3].astype(np.uint16) * cor + 127) // 255
    pronta = Image.fromarray(dados)
    if brilho:
        pronta.alpha_composite(brilho)
    return pronta


# --- Montagem --------------------------------------------------------------------
def cola(destino, im, x, y):
    """alpha_composite que aceita peça passando da borda."""
    x0, y0 = max(0, -x), max(0, -y)
    x1, y1 = min(im.width, destino.width - x), min(im.height, destino.height - y)
    if x0 < x1 and y0 < y1:
        destino.alpha_composite(im, (x + x0, y + y0), (x0, y0, x1, y1))


def sombras(itens):
    im = Image.new("RGBA", (LARG, ALT))
    lapis = ImageDraw.Draw(im)
    for peca, gx, gy in itens:
        x, y = px(gx, gy)
        if peca.faixa:
            fx, fy, larg, alt = peca.faixa
            lapis.rectangle((x + fx, y + fy, x + fx + larg - 1, y + fy + alt - 1), fill=SOMBRA)
        if peca.sombra:
            sx, sy, rx, ry = peca.sombra
            lapis.ellipse((x + sx - rx, y + sy - ry, x + sx + rx, y + sy + ry), fill=SOMBRA)
    return im


def pinta_fundo(objetos, casas, cor):
    cena, brilho = chao(), Image.new("RGBA", (LARG, ALT))
    for peca, gx, gy in rasteiras():
        x, y = px(gx, gy)
        cola(cena, peca.im, x - peca.pe[0], y - peca.pe[1])
    altos = list(em_pe())
    cena.alpha_composite(sombras(altos + [o[1:] for o in objetos]))
    for peca, gx, gy in sorted(altos, key=lambda i: i[2]):
        x, y = px(gx, gy)
        x, y = x - peca.pe[0], y - peca.pe[1]
        cola(cena, peca.im, x, y)
        brilho.paste((0, 0, 0, 0), (x, y), peca.im.getchannel("A"))
        if peca.brilho:
            cola(brilho, peca.brilho, x, y)
    return acende(cena, brilho, cor).convert("RGB")


def pinta_objetos(objetos, somas):
    """Cada objeto já com a luz do lugar dele: (nome, imagem, x, y, base)."""
    contagem = {}
    for nome, peca, gx, gy in objetos:
        x, base = px(gx, gy)
        x, y = x - peca.pe[0], base - peca.pe[1]
        larg, alt = peca.im.size
        linhas, colunas = np.clip(np.arange(y, y + alt), 0, ALT - 1), np.clip(np.arange(x, x + larg), 0, LARG - 1)
        aqui = {k: s[np.ix_(linhas, colunas)] for k, s in somas.items()}
        # luz que pega só no objeto, não no chão atrás dele
        proprios = {"monumento": d.LUZ_MONUMENTO, "mesa_guarda_sol": [(gx + 1, gy - 3.5, 3.4, 2.6)],
                    "arvore": [(gx, gy - 2.2, 1.9, 2.1)] if peca.brilho else []}.get(nome, [])
        aqui["quente"] = aqui["quente"] + soma_focos(proprios, x, y, larg, alt)
        im = acende(peca.im, peca.brilho, em_degraus(aqui, x, y))
        cx0, cy0, cx1, cy1 = im.getbbox()
        contagem[nome] = contagem.get(nome, 0) + 1
        ordem = base
        if nome == "palco":  # ninguém pisa nele: só quem está ao norte fica atrás; dos lados, a Del aparece inteira
            ordem = px(0, d.PALCO[1])[1] + 1
        yield f"{nome}_{contagem[nome]:02}", im.crop((cx0, cy0, cx1, cy1)), x + cx0, y + cy0, ordem


def empacota(imagens):
    """Prateleiras, da mais alta para a mais baixa, com 1 px de folga."""
    lugares, x, y, alto = {}, 0, 0, 0
    for nome, im in sorted(imagens.items(), key=lambda i: (-i[1].height, -i[1].width, i[0])):
        if x + im.width > ATLAS_LARG:
            x, y, alto = 0, y + alto + 1, 0
        lugares[nome] = (x, y)
        x, alto = x + im.width + 1, max(alto, im.height)
    folha = Image.new("RGBA", (ATLAS_LARG, y + alto))
    for nome, onde in lugares.items():
        folha.paste(imagens[nome], onde)
    return folha, lugares


def montar():
    """Escreve as imagens e devolve (nome, x, y, largura, altura, base) de cada objeto, em px do mapa."""
    objetos = list(contornaveis())
    casas = list(edificios())
    somas = {nome: soma_focos(lista) for nome, lista in focos(casas).items()}
    for nome, soma in refletores_nas_fachadas(casas).items():
        somas[nome] += soma
    # em 256 cores as lajes mudavam de tom; a cor inteira ainda fica leve
    pinta_fundo(objetos, casas, em_degraus(somas)).save(MAPAS / "largo-fundo.png", optimize=True)
    lisa(somas).save(MAPAS / "largo-luz.png", optimize=True)
    prontos = list(pinta_objetos(objetos, somas))
    folha, lugares = empacota({nome: im for nome, im, *_ in prontos})
    folha.save(MAPAS / "largo-objetos.png", optimize=True)
    quadros = {nome: dict(frame=dict(x=lugares[nome][0], y=lugares[nome][1], w=im.width, h=im.height), rotated=False,
                          trimmed=False, spriteSourceSize=dict(x=0, y=0, w=im.width, h=im.height),
                          sourceSize=dict(w=im.width, h=im.height)) for nome, im, *_ in prontos}
    atlas = dict(frames=quadros, meta=dict(image="largo-objetos.png", format="RGBA8888",
                                           size=dict(w=folha.width, h=folha.height), scale="1"))
    (MAPAS / "largo-objetos.json").write_text(json.dumps(atlas, separators=(",", ":")) + "\n", encoding="utf-8")
    return [(nome, x, y, im.width, im.height, base) for nome, im, x, y, base in prontos]
