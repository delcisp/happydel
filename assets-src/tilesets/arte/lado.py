"""Prédios de frente para o Largo: Rua 10 de Julho e, espelhados, Rua José Clemente.

A fachada é desenhada de frente e depois inclinada: cada metro de altura anda um metro para dentro
do lote e um para cima. As portas ficam na calçada e o telhado começa onde a parede acaba.
"""
import math

import numpy as np
from PIL import Image, ImageDraw

import casario
import largo_dados as d
from base import CONTORNO, T, Peca, Tela, ladrilha, rgba
from casario import BARRO, LUZ, escurece
from predios import (AZUL, BRANCO, CREME, FOLHAS, PEDRA, agua, balaustrada, cantaria, cornija, cumeeira, fachada,
                     frente_bar, frente_tambaqui, janela_pedra, mistura, parede, pilastra, rampa, rampa_telha,
                     sombra, telhas, vao)

A = 14  # px que a fachada reserva para o frontão
DEGRAU = 7  # px que os degraus avançam na calçada
RELOGIO = ("#1c3f9a", "#2f6fe0", "#4f95f5", "#a8d4ff", "#ffffff")  # disco azul aceso
BORDA_ACESA = "#f4f2ea"
ARDOSIA = ("#343a58", "#48506e", "#5d6885", "#75829c", "#a0abb8")


def inclina(im, alto=None):
    """Deita a vista de frente na borda esquerda: a coluna x mostra a altura x. O pé vai da linha `alto` ao fim."""
    alto = alto or im.height
    if alto != im.height:
        im = im.resize((im.width, alto), Image.Resampling.BOX)
    de = np.asarray(im)
    para = np.zeros((im.width + alto, alto, 4), np.uint8)
    for x in range(alto):
        linha = de[alto - 1 - x]
        cheia = linha[:, 3] > 110
        para[alto - x:alto - x + im.width, x][cheia] = linha[cheia] | np.array([0, 0, 0, 255], np.uint8)
    return Image.fromarray(para)


def trechos(marcas, folga=1):
    """(início, fim) de cada sequência de colunas marcadas."""
    colunas = np.flatnonzero(marcas)
    if not len(colunas):
        return []
    return [(int(g[0]), int(g[-1]) + 1) for g in np.split(colunas, np.flatnonzero(np.diff(colunas) > folga) + 1)]


def degraus(t, y0, y1, tons):
    """Dois degraus de pedra que saem da porta para a esquerda, até x = DEGRAU."""
    for x, folga in ((0, 2), (3, 0)):
        larg = DEGRAU - x
        t.r(x, y0 - folga, larg, y1 - y0 + 2 * folga, tons[3])
        t.r(x, y0 - folga, 1, y1 - y0 + 2 * folga, tons[4])
        t.r(x, y1 + folga - 1, larg, 1, tons[1])


def casa(w, h, H, F, cores, corpos, ponta, direita=False, patio=0, soleira=None, pedra=None, toldo=False):
    """Junta corpos vizinhos em um prédio de frente para a esquerda ou, espelhado, para a direita.

    H é a altura da parede em px e F, com o frontão. `cores` são parede, moldura e folhas; cada corpo é
    (y0, y1, telhado, fachada, luz). `ponta` abre janelas na parede sul, onde não há vizinho.
    `patio` recua o prédio, para ele não passar por cima da rua de trás. `soleira` é a cor que marca
    as portas na última linha da fachada e `pedra`, os tons dos degraus.
    """
    c, mold, folhas = cores
    im, brilho = (Image.new("RGBA", (w + DEGRAU, h - patio + F)) for _ in range(2))
    base = h - patio + F
    pe = Tela(w + DEGRAU, base)
    focos = []
    if patio:
        t = Tela(w + DEGRAU, base)
        adro(t, DEGRAU, patio)
        im.alpha_composite(t.im)
    parede_sul(im, brilho, base, w, H, c, mold, folhas, ponta)
    fundo = w - H
    for y0, y1, teto, corpo, luz in corpos:
        comp = y1 - y0
        im.paste(teto.rotate(-90, expand=True), (DEGRAU + H, F + y0 - H))
        t = Tela(w + DEGRAU, base)
        for y, tom in ((F + y0 - H, c[3]), (F + y1 - H - 4, c[2])):  # platibanda entre um telhado e outro
            t.r(DEGRAU + H, y, fundo, 4, tom)
            t.r(DEGRAU + H, y + 3, fundo, 1, c[0])
        sombra(t, DEGRAU + H, F + y0 - H + 4, 5, comp - 8, 90)
        im.alpha_composite(t.im)
        for x in (0, comp - 1):
            ImageDraw.Draw(corpo).line((x, corpo.height - H if F == H else A, x, corpo.height), fill=rgba("#2f2035"))
        chao = np.asarray(corpo)[-1]
        for a, b in trechos((chao == rgba(soleira or mold[4])).all(1)):
            degraus(pe, F + y0 + a, F + y0 + b, pedra or mold)
        acesas = np.asarray(luz)[A:, :, 3].any(0)
        focos += [(-1, (F + y0 + (a + b) / 2 - base) / T, 2.3, 1.9) for a, b in trechos(acesas, 8)]
        im.alpha_composite(inclina(corpo, F), (DEGRAU, y0))
        brilho.alpha_composite(inclina(luz, F), (DEGRAU, y0))
    if toldo:
        poe_toldo(im, brilho, F, h - patio, folhas)
    im.alpha_composite(pe.im)
    if direita:
        im, brilho = (v.transpose(Image.Transpose.FLIP_LEFT_RIGHT) for v in (im, brilho))
        focos = [(w / T - x, *resto) for x, *resto in focos]
    return Peca(im, (0 if direita else DEGRAU, base), brilho, focos=focos)


def poe_toldo(im, brilho, y0, comp, folhas):
    """Toldo listrado que desce da parede para a calçada, com aba solta na ponta e sombra embaixo."""
    alto, avanco, queda, aba = 70, 16, 10, 5
    t, s = Tela(*im.size), Tela(*im.size)
    for k in range(2, comp - 2):
        faixa = (k - 2) // 8
        tom = folhas if faixa % 2 else CREME
        for z in range(44, 60):
            s.p(DEGRAU + z, y0 + k - z, "#2a1a45")
        for o in range(avanco + 1):
            # duas alturas por passo, para a inclinação não deixar furos
            for z in (alto - queda * o // avanco, alto - queda * o // avanco - 1):
                t.p(DEGRAU + z - o, y0 + k - z, tom[4] if o < 2 else tom[3])
        ponta = alto - queda
        for q in range(aba - ((k - 2) % 8 in (0, 7))):
            t.p(DEGRAU + ponta - avanco - q, y0 + k - ponta + q, tom[4] if q == 0 else tom[1])
    s.im.putalpha(s.im.getchannel("A").point(lambda v: 95 if v else 0))
    im.alpha_composite(s.im)
    brilho.paste((0, 0, 0, 0), (0, 0), t.im)
    im.alpha_composite(t.im)


def casarao_lado(nome, largura, profundidade, altura, cor, moldura, cor_telhado, ponta=False, direita=False):
    n0 = ord(nome[-1])
    w, h = largura * T, profundidade * T
    c, mold = rampa(cor), rampa(moldura)
    dois = altura >= 7
    H = 80 if dois else 64 + n0 % 2 * 6
    quantos = max(1, round(h / 180))
    corpos = []
    for k in range(quantos):
        n = n0 + k
        y0, y1 = h * k // quantos, h * (k + 1) // quantos
        tons = rampa_telha(cor_telhado, n)
        teto = agua(y1 - y0, w - H, tons, (0, 46, 0, 60)[n % 4], round((w - H) * .42))
        corpos.append((y0, y1, teto, *fachada(y1 - y0, 112 if dois else H, n, c, mold, FOLHAS[n % 5], tons)))
    return casa(w, h, H, H + (10 if dois else A), (c, mold, FOLHAS[n0 % 5]), corpos, ponta, direita)


def bar_lado(nome, largura, profundidade, _, cor, moldura, cor_telhado, ponta=False, patio=0):
    """Bar de frente para a direita, com vãos abertos e toldo. O pátio murado, ao norte, é opcional."""
    n, H = ord(nome[-1]), 80
    w, h = largura * T, profundidade * T
    c, mold, folhas = rampa(cor), rampa(moldura), FOLHAS[n % 5]
    comp = h - patio
    teto = agua(comp, w - H, rampa_telha(cor_telhado, n), 46 if n % 2 else 0, round((w - H) * .42))
    corpo = (0, comp, teto, *frente_bar(comp, H, n, c, mold, folhas))
    return casa(w, h, H, H, (c, mold, folhas), [corpo], ponta, True, patio, BRANCO[4], toldo=True)


def tambaqui_lado(largura, profundidade):
    """Casa branca e azul de dois andares, com varanda, de frente para a direita. O letreiro é pendência."""
    w, h, H = largura * T, profundidade * T, 128
    corpo = (0, h, agua(h, w - H, BARRO, 40, 52), *frente_tambaqui(h, H))
    return casa(w, h, H, H, (BRANCO, AZUL, AZUL), [corpo], False, True, 0, BRANCO[4], BRANCO)


def manauara_lado(largura, profundidade):
    """Casarão térreo de esquina, de frente para a direita. O letreiro é pendência e não aparece."""
    w, h, H = largura * T, profundidade * T, 96
    corpo = (0, h, agua(h, w - H, BARRO, 56, 66), *casario.fachada(h, H, 4))
    mold = casario.TERRACOTA + ("#e09a78",)
    peca = casa(w, h, H, H, (casario.BEGE, mold, casario.MADEIRA + ("#a87058",)), [corpo], True, True, 0,
                casario.BEGE[1], casario.BEGE)
    peca.focos.append(((w - H - 74) / T, .4, 3.4, 2.4))  # janela acesa da parede sul
    return peca


def adro(t, x0, lado):
    """Canto de pedra com mureta, na sobra em triângulo ao norte de uma fachada inclinada."""
    for y in range(lado):
        for x in range(x0, x0 + lado - y):
            t.p(x, y, mistura(PEDRA[1], PEDRA[2], .1 if x % 16 == 7 or y % 16 == 0 else .45))
    balaustrada(t, x0, 0, lado, PEDRA, 12)
    t.r(x0, 0, 7, lado, PEDRA[3])
    t.r(x0, 0, 2, lado, PEDRA[4])
    t.r(x0 + 6, 0, 1, lado, PEDRA[0])


def parede_sul(im, brilho, base, w, H, c, mold, folhas, janelas):
    """Lado do prédio na esquina: parede mais escura que a frente, com janelas simples se não houver vizinho."""
    t, b = Tela(w, H), Tela(w, H)
    lado = (c[0], mistura(c[0], c[1], .6), c[1], c[2], c[3])
    parede(t, 0, 0, w, H, lado, 7)
    cornija(t, 0, 0, w, mold)
    t.r(0, H - 7, w, 7, lado[1])
    for i, x in enumerate((H + 24, H + 74, H + 124)):
        if janelas and x < w - 12:
            vao(t, b, x, 18, 16, 32, "janela" if i == 1 else "fechada", "reta", mold, folhas, i == 1)
    for x in range(H):  # a frente inclinada corta o canto
        t.im.paste((0, 0, 0, 0), (x, 0, x + 1, H - x))
    im.alpha_composite(t.im, (DEGRAU, base - H))
    brilho.alpha_composite(b.im, (DEGRAU, base - H))


# --- Paróquia ----------------------------------------------------------------------------
NAVE, TORRE, FUNDO = 192, 80, 60  # px: frente da nave, frente e lado da torre
BEIRAL, CUME, SINOS = 84, 136, 150  # alturas: parede da nave, ponta da empena e topo da torre


def disco(t, cx, cy, r, c):
    for yy in range(-r, r):
        m = round(math.sqrt(r * r - (yy + .5) ** 2))
        t.r(cx - m, cy + yy, 2 * m, 1, c)


def frente_da_nave():
    """Vista de frente: três portas, rosácea, duas janelas e empena com cruz."""
    alto = CUME + 20
    t, b = Tela(NAVE, alto), Tela(NAVE, alto)
    eixo, y = NAVE // 2, alto - BEIRAL
    cantaria(t, 0, alto - CUME, NAVE, CUME, 3)
    for i in range(NAVE):  # recorta a empena e põe a capa de pedra
        q = abs(i + .5 - eixo) / eixo
        topo = alto - round(BEIRAL + (CUME - BEIRAL) * (1 - q))
        t.im.paste((0, 0, 0, 0), (i, 0, i + 1, topo))
        for k, c in enumerate((4, 4, 4, 3, 3, 1, 0)):
            t.p(i, topo + k, PEDRA[c])
            if k < 4:  # a borda recebe o refletor
                b.px[i, topo + k] = rgba(BORDA_ACESA, 190 - 40 * k)
    t.r(eixo - 1, 0, 4, 22, PEDRA[4])  # cruz
    t.r(eixo - 6, 6, 14, 4, PEDRA[4])
    b.r(eixo - 1, 0, 4, 22, PEDRA[4])
    b.r(eixo - 6, 6, 14, 4, PEDRA[4])
    # rosácea
    cy = y + 4
    for r, c in ((23, PEDRA[0]), (22, PEDRA[4]), (19, PEDRA[1]), (18, PEDRA[0])):
        disco(t, eixo, cy, r, c)
    for yy in range(-17, 17):
        for xx in range(-17, 17):
            r, ang = math.hypot(xx + .5, yy + .5), (math.atan2(yy + .5, xx + .5) / math.pi * 4 + 8.5) % 1
            if r > 16.5 or 4.5 < r < 6 or (r >= 6 and abs(ang - .5) > .5 - 1.4 / r):
                continue
            b.p(eixo + xx, cy + yy, LUZ[3] if r < 4 else LUZ[2] if r < 10.5 else "#7fb4c8" if r < 13.5 else LUZ[1])
    for cx in (eixo - 58, eixo + 58):
        janela_pedra(t, b, cx, y + 9, 14, 18, True)
    cornija(t, 0, alto - 55, NAVE, PEDRA)
    sombra(t, 0, alto - 51, NAVE, 2, 70)
    for x in (1, eixo - 32, eixo + 24, NAVE - 9):
        pilastra(t, x, alto - 50, 8, 50, PEDRA)
    t.r(0, alto - 6, NAVE, 6, PEDRA[1])
    vao(t, b, eixo, alto - 47, 34, 47, "porta", "pleno", PEDRA, FOLHAS[1], True)
    for cx in (eixo - 58, eixo + 58):
        vao(t, b, cx, alto - 40, 24, 40, "porta", "pleno", PEDRA, FOLHAS[1], True)
    for cx in (eixo - 28, eixo + 28):  # lanternas
        t.r(cx - 2, alto - 34, 4, 2, CONTORNO)
        b.r(cx - 2, alto - 32, 4, 6, LUZ[2])
    return t.im, b.im


def face_da_torre(larg, frontal):
    """Uma face da torre, de frente: sineira, relógio e janela na frente; veneziana no lado sul."""
    t, b = Tela(larg, SINOS), Tela(larg, SINOS)
    cantaria(t, 0, 0, larg, SINOS, 5)
    for x, c in ((0, PEDRA[4]), (larg - 3, PEDRA[1])):
        t.r(x, 0, 3, SINOS, c)
    for y in (0, SINOS - 98, SINOS - 55):
        cornija(t, 0, y, larg, PEDRA, True)
        sombra(t, 0, y + 7, larg, 3, 70)
    cx = larg // 2
    if frontal:
        for k in (-larg // 5, larg // 5):
            janela_pedra(t, b, cx + k, 14, 18, 32, True, True)
    else:
        vao(t, b, cx, 16, 20, 30, "fechada", "pleno", PEDRA, ARDOSIA, False)
    if frontal:
        for r, c in ((13, PEDRA[0]), (12, PEDRA[4]), (10, PEDRA[1])):
            disco(t, cx, SINOS - 74, r, c)
        for r, c in ((10, RELOGIO[0]), (9, RELOGIO[1]), (6, RELOGIO[2])):
            disco(b, cx, SINOS - 74, r, c)
        for x, y in ((-1, -9), (-1, 7), (-9, -1), (7, -1)):  # quartos de hora
            b.r(cx + x, SINOS - 74 + y, 2, 2, RELOGIO[3])
        b.r(cx - 1, SINOS - 80, 2, 7, RELOGIO[4])
        b.r(cx, SINOS - 74, 5, 2, RELOGIO[4])
        janela_pedra(t, b, cx, SINOS - 40, 18, 28, True)
    t.r(0, SINOS - 6, larg, 6, PEDRA[1])
    return t.im, b.im


def paroquia_lado():
    """Nave com a frente para a praça e a torre no canto de baixo. A cumeeira segue para a direita."""
    x0, y0, x1, y1 = d.PAROQUIA["lote"]
    w, h, E = (x1 - x0) * T + DEGRAU, (y1 - y0) * T, DEGRAU
    dy0, dy1 = d.PAROQUIA["porta_rua"][1::2]
    eixo = round(((dy0 + dy1) / 2 - y0) * T)
    n0, n1 = eixo - NAVE // 2, eixo + NAVE // 2
    im, brilho = Image.new("RGBA", (w, h)), Image.new("RGBA", (w, h))

    def poe(faz, x, y):
        for destino, origem in zip((im, brilho), faz):
            destino.alpha_composite(origem, (max(x, 0), max(y, 0)), (max(-x, 0), max(-y, 0)))

    # adro fechado ao lado da nave, com mureta
    t = Tela(w, h)
    adro(t, E, n0)
    im.alpha_composite(t.im)

    # telhado comprido
    norte, cume, sul = n0 - BEIRAL, eixo - CUME, n1 - BEIRAL
    frente = ladrilha(telhas(ARDOSIA), w, h, lambda i, j: (i % 4, j % 4))
    fundo = escurece(frente.transpose(Image.Transpose.FLIP_TOP_BOTTOM), .7)
    a, c = E + BEIRAL, E + CUME
    for origem, pontos in ((fundo, ((a, norte), (w, norte), (w, cume), (c, cume))),
                           (frente, ((c, cume), (w, cume), (w, sul), (a, sul)))):
        m = Image.new("L", (w, h))
        ImageDraw.Draw(m).polygon(pontos, fill=255)
        im.paste(origem, (0, 0), m)
    t = Tela(w, h)
    cumeeira(t, c, cume, w, cume, ARDOSIA)
    # lado sul da nave, quase todo atrás da torre
    alto = h - sul
    cantaria(t, a, sul, w - a, alto, 8)
    cornija(t, a, sul, w - a, PEDRA, True)
    sombra(t, a, sul + 7, w - a, 4, 90)
    im.alpha_composite(t.im)
    poe([inclina(v) for v in frente_da_nave()], E, n0 - CUME - 20)

    # torre: a frente e o lado sul inclinam juntos
    lado, luz = face_da_torre(FUNDO, False)
    lado = escurece(lado, .74)
    for z in range(SINOS):
        for destino, origem in ((im, lado), (brilho, luz)):
            linha = origem.crop((0, SINOS - 1 - z, FUNDO, SINOS - z))
            if destino is im:  # tapa a luz do que ficou atrás
                brilho.paste((0, 0, 0, 0), (E + z, h - 1 - z, E + z + FUNDO, h - z))
            destino.alpha_composite(linha, (E + z, h - 1 - z))
    frente_t = [inclina(v) for v in face_da_torre(TORRE, True)]
    brilho.paste((0, 0, 0, 0), (E, h - TORRE - SINOS), frente_t[0])
    poe(frente_t, E, h - TORRE - SINOS)
    # coruchéu de quatro águas
    xa, xb, ya, yb = E + SINOS - 3, E + SINOS + FUNDO + 2, h - SINOS - TORRE - 2, h - SINOS + 3
    ponta = ((xa + xb) // 2 + 16, (ya + yb) // 2 - 62)
    lapis = ImageDraw.Draw(im)
    for p, q, tom in (((xb, ya), (xb, yb), 0), ((xa, ya), (xa, yb), 3), ((xa, yb), (xb, yb), 1)):
        lapis.polygon((p, q, ponta), fill=rgba(ARDOSIA[tom]))
        for k in range(1, 7):  # fiadas de ardósia
            f = k / 7
            u, v = (tuple(round(r[i] + (ponta[i] - r[i]) * f) for i in (0, 1)) for r in (p, q))
            lapis.line((u, v), fill=rgba(ARDOSIA[max(tom - 1, 0)]))
    lapis.line(((xa, yb), ponta), fill=rgba(ARDOSIA[4]), width=2)
    lapis.line(((xa, ya), (xa, yb), (xb, yb)), fill=rgba(PEDRA[4]), width=3)
    aceso = ImageDraw.Draw(brilho)
    aceso.line(((xa, ya), (xa, yb), (xb, yb)), fill=rgba(BORDA_ACESA, 190), width=2)
    aceso.line(((xa, yb), ponta), fill=rgba(BORDA_ACESA, 90))
    t = Tela(w, h)
    x, y = ponta
    t.r(x - 1, y - 18, 3, 20, PEDRA[4])
    t.r(x - 5, y - 13, 11, 3, PEDRA[4])
    ImageDraw.Draw(brilho).rectangle((x - 1, y - 18, x + 1, y), fill=rgba(PEDRA[4]))
    ImageDraw.Draw(brilho).rectangle((x - 5, y - 13, x + 5, y - 11), fill=rgba(PEDRA[4]))
    for cy, meia in ((eixo, 26), (eixo - 58, 15), (eixo + 58, 15)):
        degraus(t, cy - meia, cy + meia, PEDRA)
    im.alpha_composite(t.im)
    focos = [(-1.2, (eixo - h) / T, 3.4, 3)] + [(-1, (eixo + k - h) / T, 2.6, 2.2) for k in (-58, 58)]
    return Peca(im, (E, h), brilho, focos=focos)


def luzes_paroquia():
    """Refletores que sobem pela frente da Paróquia, em metros: nave e torre."""
    x0, _, _, y1 = d.PAROQUIA["lote"]
    eixo = sum(d.PAROQUIA["porta_rua"][1::2]) / 2
    return [(x0 + 1.5, eixo - 1.5, 3, 6), (x0 + 4.5, eixo - 5, 3.2, 4), (x0 + 1.5, y1 - 4, 3, 3.6),
            (x0 + 5.5, y1 - 8, 2.6, 3), (x0 + 7.5, y1 - 10.5, 2, 2.4)]


def luzes_altas_paroquia():
    """Luz branca do alto: triângulo da frente e base da ponta da torre."""
    x0, _, _, y1 = d.PAROQUIA["lote"]
    eixo = sum(d.PAROQUIA["porta_rua"][1::2]) / 2
    return [(x0 + 6.6, eixo - 7.6, 2, 2.4), (x0 + 5.8, eixo - 2.2, 1.4, 2.6), (x0 + 10.6, y1 - 11.4, 2.4, 2.4)]
