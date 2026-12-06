"""Fondos de 320x180 (resolución base del juego), lluvia y logo."""
import random
from PIL import Image, ImageDraw
from pix import PALETA, a_imagen, grilla
from tiles import TILES, FAROL, OBJETOS, MUEBLES

ANCHO, ALTO = 320, 180

CIELO = [(12, 10, 26), (18, 14, 38), (26, 20, 52), (36, 28, 68), (48, 36, 84)]
SILUETA_LEJOS = (28, 24, 54)
VENTANA_LEJOS = (150, 118, 46)


def cielo(semilla=7):
    """Cielo nocturno en franjas con tramado (dithering) estilo NES, luna y estrellas."""
    img = Image.new('RGBA', (ANCHO, ALTO), CIELO[0] + (255,))
    px = img.load()
    franja = ALTO // len(CIELO)
    for y in range(ALTO):
        i = min(y // franja, len(CIELO) - 1)
        resto = y % franja
        for x in range(ANCHO):
            c = CIELO[i]
            # tramado en el borde entre franjas
            if i + 1 < len(CIELO) and resto >= franja - 4 and (x + y) % (2 if resto >= franja - 2 else 4) == 0:
                c = CIELO[i + 1]
            px[x, y] = c + (255,)
    r = random.Random(semilla)
    for _ in range(90):
        x, y = r.randrange(ANCHO), r.randrange(ALTO * 2 // 3)
        px[x, y] = (PALETA['W'] if r.random() < 0.3 else PALETA['l']) + (255,)
    for _ in range(6):  # estrellas grandes en cruz
        x, y = r.randrange(4, ANCHO - 4), r.randrange(4, 80)
        for dx, dy in [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]:
            px[x + dx, y + dy] = PALETA['W'] + (255,)
    # Luna
    luna = grilla('''
.....KKKKKK.....
...KKWWWWWWKK...
..KWWWWWWLWWWK..
.KWWLLWWWWWWWWK.
.KWWLLWWWWWWLWK.
KWWWWWWWWWWWWWWK
KWWWWWWWLLWWWWWK
KWWWWWWWLLWWWWWK
KWWLWWWWWWWWWWWK
KWWWWWWWWWWWLLWK
KWWWWWWWWWWWLLWK
.KWWWWLWWWWWWWK.
.KWWWWWWWWWWWWK.
..KWWWWWWWLWWK..
...KKWWWWWWKK...
.....KKKKKK.....
''', 16)
    img.alpha_composite(a_imagen(luna), (262, 18))
    return img


def edificios_lejos(semilla=3):
    img = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = random.Random(semilla)
    x = 0
    while x < ANCHO:
        w = r.randrange(18, 44)
        h = r.randrange(50, 110)
        y0 = ALTO - 40 - h
        d.rectangle([x, y0, x + w - 1, ALTO - 1], fill=SILUETA_LEJOS + (255,))
        if r.random() < 0.3:  # antena
            ax = x + w // 2
            d.line([ax, y0 - 10, ax, y0], fill=SILUETA_LEJOS + (255,))
            img.putpixel((ax, y0 - 11), PALETA['A'] + (255,))
        for wy in range(y0 + 4, ALTO - 44, 7):
            for wx in range(x + 3, x + w - 3, 5):
                if r.random() < 0.18:
                    d.rectangle([wx, wy, wx + 1, wy + 2], fill=VENTANA_LEJOS + (255,))
        x += w + r.randrange(0, 6)
    return img


def pintar_tile(img, nombre, tx, ty):
    img.alpha_composite(a_imagen(TILES[nombre]), (tx * 16, ty * 16))


def edificios_cerca(semilla=11):
    """Fila de casas y edificios de ladrillo hechos con tiles (fondo transparente arriba)."""
    img = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    r = random.Random(semilla)
    col = 0
    while col < ANCHO // 16:
        ancho = r.choice([3, 4, 5])
        pisos = r.choice([3, 4, 5, 6])
        y_base = 9  # fila de tiles donde empieza la vereda
        top = y_base - pisos
        for c in range(col, min(col + ancho, ANCHO // 16)):
            pintar_tile(img, 'techo_borde', c, top - 1)
            for f in range(top, y_base):
                es_borde = c in (col, col + ancho - 1)
                if not es_borde and f < y_base - 2 and (f - top) % 2 == 0:
                    pintar_tile(img, 'ventana_prendida' if r.random() < 0.4 else 'ventana_apagada', c, f)
                else:
                    pintar_tile(img, 'ladrillo', c, f)
        # puerta
        pc = col + 1 if ancho > 2 else col
        if pc < ANCHO // 16:
            pintar_tile(img, 'puerta_arriba', pc, y_base - 2)
            pintar_tile(img, 'puerta_abajo', pc, y_base - 1)
        col += ancho + (1 if r.random() < 0.4 else 0)
    return img


def suelo():
    img = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    for c in range(ANCHO // 16):
        pintar_tile(img, 'vereda', c, 9)
        pintar_tile(img, 'calle_linea' if c % 2 == 0 else 'calle', c, 10)
        img.alpha_composite(a_imagen(TILES['calle']), (c * 16, 176))
    return img


def farol(img, x, y_pie):
    f = a_imagen(FAROL)
    # halo de luz tramado (estilo 8 bits): puntos cálidos cada vez más separados
    cx, cy = x + 8, y_pie - 48 + 5
    px = img.load()
    for yy in range(cy - 20, cy + 32):
        for xx in range(cx - 22, cx + 23):
            if not (0 <= xx < img.width and 0 <= yy < img.height):
                continue
            dx, dy = (xx - cx) / 22, (yy - cy) / 32 if yy > cy else (yy - cy) / 20
            d2 = dx * dx + dy * dy
            if d2 > 1:
                continue
            patron = (xx + yy) % 2 == 0 if d2 < 0.25 else (xx % 2 == 0 and yy % 2 == 0) if d2 < 0.6 else False
            if patron:
                r, g, b, a = px[xx, yy]
                px[xx, yy] = (min(255, (r + 150) // 2 + 20), min(255, (g + 110) // 2 + 10), max(0, (b + 40) // 2 - 10), 255)
    img.alpha_composite(f, (x, y_pie - 48))


def lluvia(cuadro, semilla=5):
    img = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    px = img.load()
    r = random.Random(semilla)
    for _ in range(70):
        x0, y0 = r.randrange(ANCHO), r.randrange(ALTO)
        y0 = (y0 + cuadro * 20) % ALTO
        x0 = (x0 - cuadro * 6) % ANCHO
        for k in range(5):
            x, y = (x0 - k // 2) % ANCHO, (y0 + k) % ALTO
            px[x, y] = (120, 150, 210, 150)
    return img


# ---------------- Logo ----------------
LETRAS = {
    'B': ['XXXX.', 'X...X', 'X...X', 'XXXX.', 'X...X', 'X...X', 'XXXX.'],
    'Y': ['X...X', 'X...X', '.X.X.', '..X..', '..X..', '..X..', '..X..'],
    'T': ['XXXXX', '..X..', '..X..', '..X..', '..X..', '..X..', '..X..'],
    'E': ['XXXXX', 'X....', 'X....', 'XXXX.', 'X....', 'X....', 'XXXXX'],
    'A': ['.XXX.', 'X...X', 'X...X', 'XXXXX', 'X...X', 'X...X', 'X...X'],
    'N': ['X...X', 'XX..X', 'X.X.X', 'X..XX', 'X...X', 'X...X', 'X...X'],
    'D': ['XXXX.', 'X...X', 'X...X', 'X...X', 'X...X', 'X...X', 'XXXX.'],
    'I': ['XXX', '.X.', '.X.', '.X.', '.X.', '.X.', 'XXX'],
    'O': ['.XXX.', 'X...X', 'X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
    'C': ['.XXXX', 'X....', 'X....', 'X....', 'X....', 'X....', '.XXXX'],
}


def logo(texto_lineas=('BYTE', 'BANDIDO'), k=3):
    """Logo con letras gruesas: degradé oro→naranja, contorno negro y sombra roja."""
    alto_letra = 7 * k
    lineas = []
    for t in texto_lineas:
        w = sum(len(LETRAS[c][0]) * k + k for c in t) - k
        lineas.append((t, w))
    W = max(w for _, w in lineas) + 4
    H = len(lineas) * (alto_letra + k * 2) + 4
    mascara = Image.new('L', (W, H), 0)
    m = mascara.load()
    for li, (t, w) in enumerate(lineas):
        x = (W - w) // 2
        y = 2 + li * (alto_letra + k * 2)
        for c in t:
            g = LETRAS[c]
            for fy, fila in enumerate(g):
                for fx, ch in enumerate(fila):
                    if ch == 'X':
                        for a in range(k):
                            for b in range(k):
                                m[x + fx * k + a, y + fy * k + b] = 255
            x += len(g[0]) * k + k
    img = Image.new('RGBA', (W + 2, H + 2), (0, 0, 0, 0))
    px = img.load()
    # sombra
    for y in range(H):
        for x in range(W):
            if m[x, y]:
                px[x + 2, y + 2] = PALETA['b'] + (255,)
    # contorno
    for y in range(H):
        for x in range(W):
            if m[x, y]:
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        xx, yy = x + dx, y + dy
                        if 0 <= xx < W and 0 <= yy < H and not m[xx, yy]:
                            px[xx, yy] = PALETA['K'] + (255,)
    # relleno degradé por franjas dentro de cada línea
    for y in range(H):
        rel = ((y - 2) % (alto_letra + k * 2)) / alto_letra
        color = PALETA['W'] if rel < 0.15 else PALETA['Y'] if rel < 0.5 else PALETA['y'] if rel < 0.8 else PALETA['O']
        for x in range(W):
            if m[x, y]:
                px[x, y] = color + (255,)
    return img


def escena_barrio():
    img = cielo()
    img.alpha_composite(edificios_lejos())
    img.alpha_composite(edificios_cerca())
    img.alpha_composite(suelo())
    for x in (40, 168, 296):
        farol(img, x, 148)
    img.alpha_composite(a_imagen(TILES['arbusto']), (120, 132))
    img.alpha_composite(a_imagen(TILES['tacho']), (232, 132))
    return img


def escena_callejon():
    img = cielo(semilla=9)
    capa = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    for c in range(ANCHO // 16):
        for f in range(0, 9):
            if c in (0, 1, 2, 17, 18, 19) or f >= 4:
                nombre = 'ladrillo'
                if f in (1, 5) and c in (1, 18):
                    nombre = 'ventana_apagada'
                capa.alpha_composite(a_imagen(TILES[nombre]), (c * 16, f * 16))
    for c in range(3, 17):
        capa.alpha_composite(a_imagen(TILES['techo_borde']), (c * 16, 3 * 16))
    img.alpha_composite(capa)
    # oscurecer el fondo del callejón
    sombra = Image.new('RGBA', (ANCHO, ALTO), (8, 6, 16, 90))
    img.alpha_composite(sombra)
    for c in range(ANCHO // 16):
        img.alpha_composite(a_imagen(TILES['vereda']), (c * 16, 9 * 16))
        img.alpha_composite(a_imagen(TILES['calle']), (c * 16, 10 * 16))
        img.alpha_composite(a_imagen(TILES['calle']), (c * 16, 176))
    for x in (112, 128, 200):
        img.alpha_composite(a_imagen(TILES['tacho']), (x, 132))
    img.alpha_composite(a_imagen(OBJETOS['notebook'][0]), (150, 134))
    farol(img, 264, 148)
    return img


def escena_mansion():
    img = cielo(semilla=21)
    img.alpha_composite(edificios_lejos(semilla=8))
    capa = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    # casa grande centrada
    for c in range(6, 14):
        capa.alpha_composite(a_imagen(TILES['techo_borde']), (c * 16, 1 * 16))
        capa.alpha_composite(a_imagen(TILES['techo']), (c * 16, 2 * 16))
        for f in range(3, 9):
            nombre = 'piedra'
            if f in (4, 6) and c not in (6, 13, 9, 10):
                nombre = 'ventana_prendida' if (c + f) % 3 == 0 else 'ventana_apagada'
            capa.alpha_composite(a_imagen(TILES[nombre]), (c * 16, f * 16))
    capa.alpha_composite(a_imagen(TILES['puerta_arriba']), (9 * 16 + 8, 7 * 16))
    capa.alpha_composite(a_imagen(TILES['puerta_abajo']), (9 * 16 + 8, 8 * 16))
    img.alpha_composite(capa)
    for c in range(ANCHO // 16):
        img.alpha_composite(a_imagen(TILES['reja']), (c * 16, 8 * 16))
        img.alpha_composite(a_imagen(TILES['vereda']), (c * 16, 9 * 16))
        img.alpha_composite(a_imagen(TILES['calle_linea'] if c % 2 else TILES['calle']), (c * 16, 10 * 16))
        img.alpha_composite(a_imagen(TILES['calle']), (c * 16, 176))
    for x in (24, 280):
        farol(img, x, 148)
    for x in (72, 232):
        img.alpha_composite(a_imagen(TILES['arbusto']), (x, 132))
    return img


def pantalla_titulo():
    img = cielo()
    img.alpha_composite(edificios_lejos())
    img.alpha_composite(suelo())
    for x in (56, 248):
        farol(img, x, 148)
    lg = logo()
    img.alpha_composite(lg, ((ANCHO - lg.width) // 2, 34))
    return img


def ventana_de_noche(img, x, y, w=48, h=40):
    """Ventana interior que muestra el cielo nocturno (recorta la capa de cielo)."""
    c = cielo(semilla=31).crop((200, 6, 200 + w - 6, 6 + h - 6))
    marco = Image.new('RGBA', (w, h), PALETA['K'] + (255,))
    md = ImageDraw.Draw(marco)
    md.rectangle([1, 1, w - 2, h - 2], fill=PALETA['F'] + (255,))
    marco.paste(c, (3, 3))
    md.line([w // 2, 3, w // 2, h - 4], fill=PALETA['F'] + (255,), width=2)
    md.line([3, h // 2, w - 4, h // 2], fill=PALETA['F'] + (255,), width=2)
    img.alpha_composite(marco, (x, y))


def escena_guarida():
    """Cocina de Doña Selecta: la guarida de la banda."""
    img = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 255))
    for c in range(ANCHO // 16):
        for f in range(0, 9):
            pintar_tile(img, 'papel_pared', c, f)
        pintar_tile(img, 'zocalo', c, 9)
        pintar_tile(img, 'piso_cocina', c, 10)
        img.alpha_composite(a_imagen(TILES['piso_cocina']), (c * 16, 176))
    ventana_de_noche(img, 200, 36)
    img.alpha_composite(a_imagen(MUEBLES['heladera']), (280, 112))
    img.alpha_composite(a_imagen(MUEBLES['cuadro_codicia']), (64, 44))
    for dx, dy in [(4, 4), (9, 7), (6, 9)]:
        img.alpha_composite(a_imagen(MUEBLES['dardo']), (64 + dx, 44 + dy))
    img.alpha_composite(a_imagen(MUEBLES['mesa']), (120, 126))
    img.alpha_composite(a_imagen(MUEBLES['lampara']), (128, 0))
    # luz cálida de la lámpara (tramado)
    px = img.load()
    for yy in range(12, 150):
        for xx in range(80, 192):
            dx, dy = (xx - 136) / 56, (yy - 12) / 138
            if dx * dx + dy * dy < 1 and (xx + yy) % 2 == 0 and abs(dx) < dy * 1.2:
                r, g, b, a = px[xx, yy]
                px[xx, yy] = (min(255, r + 28), min(255, g + 20), b, 255)
    sombra = Image.new('RGBA', (ANCHO, ALTO), (8, 6, 16, 70))
    img.alpha_composite(sombra)
    return img


def cartel(texto, color=PALETA['Y'], fondo=PALETA['K']):
    w = sum(len(LETRAS[c][0]) + 1 for c in texto) + 3
    img = Image.new('RGBA', (w, 11), fondo + (255,))
    x = 2
    for c in texto:
        for fy, fila in enumerate(LETRAS[c]):
            for fx, ch in enumerate(fila):
                if ch == 'X':
                    img.putpixel((x + fx, 2 + fy), color + (255,))
        x += len(LETRAS[c][0]) + 1
    return img


def escena_centro():
    """El centro: el Banco de Puerto Registro entre edificios."""
    img = cielo(semilla=13)
    img.alpha_composite(edificios_lejos(semilla=17))
    capa = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    # edificios de ladrillo a los costados
    for c in list(range(0, 5)) + list(range(15, 20)):
        alto = 3
        pintar_tile(capa, 'techo_borde', c, alto - 1)
        for f in range(alto, 9):
            nombre = 'ventana_prendida' if (c * 7 + f * 3) % 5 == 0 else 'ventana_apagada' if (c + f) % 2 == 0 else 'ladrillo'
            pintar_tile(capa, nombre, c, f)
    # banco con columnas
    for c in range(5, 15):
        pintar_tile(capa, 'techo_borde', c, 2)
        pintar_tile(capa, 'piedra', c, 3)
        for f in range(4, 9):
            pintar_tile(capa, 'columna' if c % 2 == 1 else 'piedra', c, f)
    pintar_tile(capa, 'puerta_arriba', 10, 7)
    pintar_tile(capa, 'puerta_abajo', 10, 8)
    img.alpha_composite(capa)
    letrero = cartel('BANCO')
    img.alpha_composite(letrero, ((ANCHO - letrero.width) // 2, 50))
    for c in range(ANCHO // 16):
        img.alpha_composite(a_imagen(TILES['vereda']), (c * 16, 9 * 16))
        img.alpha_composite(a_imagen(TILES['calle_linea'] if c % 2 else TILES['calle']), (c * 16, 10 * 16))
        img.alpha_composite(a_imagen(TILES['calle']), (c * 16, 176))
    for x in (56, 248):
        farol(img, x, 148)
    return img


def marco_celular():
    """Cuerpo del celular de 96x168 con la pantalla (8,20)-(88,148) transparente."""
    w, h = 96, 168
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=10, fill=PALETA['K'] + (255,))
    d.rounded_rectangle([2, 2, w - 3, h - 3], radius=9, fill=(36, 30, 62, 255))
    d.rounded_rectangle([3, 3, w - 4, 8], radius=3, fill=(58, 50, 96, 255))
    d.rectangle([7, 19, 88, 149], fill=PALETA['K'] + (255,))
    d.rectangle([8, 20, 87, 148], fill=(0, 0, 0, 0))
    d.rectangle([36, 10, 59, 12], fill=PALETA['K'] + (255,))
    d.ellipse([42, 153, 53, 164], fill=PALETA['K'] + (255,))
    d.ellipse([44, 155, 51, 162], fill=PALETA['l'] + (255,))
    # sin suavizado: todo píxel queda opaco o transparente
    px = img.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    return img
