"""Herramientas para dibujar pixel art a partir de texto (cada carácter = un color)."""
from PIL import Image

# ---------------- PALETA (estilo NES, noche) ----------------
PALETA = {
    '.': None,
    'K': (14, 10, 28),      # contorno casi negro
    'W': (244, 240, 232),   # blanco
    'H': (82, 58, 140),     # buzo violeta
    'h': (50, 34, 92),      # buzo sombra
    'B': (214, 60, 60),     # pañuelo rojo
    'b': (140, 30, 44),
    'S': (240, 196, 160),   # piel (se reemplaza según el tono elegido)
    's': (198, 146, 112),
    'R': (96, 58, 30),      # pelo
    'P': (44, 58, 104),     # pantalón
    'p': (28, 36, 70),
    'F': (120, 80, 44),     # zapatillas
    'f': (78, 50, 26),
    'G': (186, 146, 80),    # bolsa del botín
    'g': (124, 92, 46),
    'Y': (252, 208, 64),    # oro / luz
    'y': (204, 140, 24),
    'L': (156, 158, 178),   # gris claro
    'l': (92, 94, 116),     # gris oscuro
    'N': (48, 82, 176),     # azul policía
    'n': (26, 44, 108),
    'O': (236, 124, 44),    # naranja
    'V': (156, 66, 150),    # violeta/magenta
    'v': (98, 36, 96),
    'Z': (206, 206, 216),   # pelo canoso
    'E': (64, 160, 84),     # verde
    'e': (32, 96, 52),
    'D': (30, 26, 52),      # azul noche
    'd': (20, 18, 38),
    'C': (64, 58, 104),     # ladrillo noche
    'c': (44, 40, 76),
    'U': (110, 190, 240),   # celeste (vidrio, pantalla)
    'u': (60, 120, 180),
    'A': (250, 96, 96),     # rojo alarma claro
    'T': (168, 108, 70),    # piel morena (personajes secundarios)
    't': (122, 76, 46),
    'o': (168, 78, 24),     # naranja oscuro
    'X': (8, 6, 16),        # negro puro (sombras de fondo)
    'Q': (150, 36, 44),     # reflejos rojos del pelo (Developeric)
    'q': (46, 24, 28),      # pelo oscuro
    'a': (206, 150, 108),   # piel de Developeric
    'r': (160, 108, 76),
    'I': (40, 40, 50),      # rompevientos negro
    'i': (24, 24, 32),      # costuras del rompevientos / pantalón
    'M': (198, 232, 64),    # franjas verde lima de la moto
    'm': (130, 160, 40),
    'w': (196, 198, 210),   # cromado
}

# Tonos de piel del creador de personaje: (piel, sombra, pelo)
TONOS = {
    'claro':  ((240, 196, 160), (198, 146, 112), (96, 58, 30)),
    'oscuro': ((126, 80, 50), (88, 52, 32), (28, 20, 18)),
}


def grilla(texto, ancho=None):
    filas = [f for f in texto.strip('\n').split('\n')]
    filas = [f.rstrip() for f in filas]
    w = ancho or max(len(f) for f in filas)
    out = []
    for i, f in enumerate(filas):
        if len(f) > w:
            raise ValueError(f'fila {i} demasiado larga ({len(f)}>{w}): {f!r}')
        out.append(f.ljust(w, '.'))
    return out


def a_imagen(filas, paleta=PALETA):
    h, w = len(filas), len(filas[0])
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    px = img.load()
    for y, f in enumerate(filas):
        for x, ch in enumerate(f):
            if ch not in paleta:
                raise ValueError(f'color desconocido {ch!r} en ({x},{y})')
            c = paleta[ch]
            if c is not None:
                px[x, y] = c + (255,)
    return img


def vacia(w, h):
    return [['.'] * w for _ in range(h)]


def pegar(lienzo, filas, x0, y0):
    """Pega una grilla sobre otra (los '.' son transparentes)."""
    for y, f in enumerate(filas):
        for x, ch in enumerate(f):
            if ch == '.':
                continue
            yy, xx = y0 + y, x0 + x
            if 0 <= yy < len(lienzo) and 0 <= xx < len(lienzo[0]):
                lienzo[yy][xx] = ch
    return lienzo


def texto_lienzo(lienzo):
    return [''.join(f) for f in lienzo]


def espejo(filas):
    return [f[::-1] for f in filas]


def hoja(frames, cols=None):
    """Une imágenes del mismo tamaño en una hoja (sprite sheet) horizontal o en grilla."""
    w, h = frames[0].size
    cols = cols or len(frames)
    filas = (len(frames) + cols - 1) // cols
    img = Image.new('RGBA', (w * cols, h * filas), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        img.paste(f, ((i % cols) * w, (i // cols) * h), f)
    return img


def escalar(img, k):
    return img.resize((img.width * k, img.height * k), Image.NEAREST)


def cambiar_tono(img, tono):
    """Reemplaza los colores de piel/pelo base por los del tono elegido."""
    base = [PALETA['S'], PALETA['s'], PALETA['R']]
    nuevo = TONOS[tono]
    img = img.copy()
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in base:
                px[x, y] = nuevo[base.index((r, g, b))] + (255,)
    return img
