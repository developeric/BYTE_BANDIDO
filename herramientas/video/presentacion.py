"""
Genera public/video/presentacion.mp4: la presentación de Developeric Games.
Pantalla negra → aparece el logo en escalones → el logo se desarma en código verde → negro.

Necesita Python 3, Pillow y ffmpeg:  pip install pillow   (ffmpeg aparte)
Uso:  python3 presentacion.py
"""
import os
import random
import shutil
import subprocess
import tempfile

from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
LOGO = os.path.join(RAIZ, 'public', 'graficos', 'ui', 'logo_estudio.png')
FUENTE = os.path.join(RAIZ, 'node_modules', '@fontsource', 'press-start-2p', 'files', 'press-start-2p-latin-400-normal.woff')
SALIDA = os.path.join(RAIZ, 'public', 'video', 'presentacion.mp4')

ANCHO, ALTO, FPS = 1920, 1080, 60
# Tiempos en milisegundos (iguales a los que usaba la versión dibujada en el navegador)
NEGRO, APARECE, QUIETO, DESARME, FINAL_NEGRO = 900, 1100, 1300, 1900, 400
TOTAL = NEGRO + APARECE + QUIETO + DESARME + FINAL_NEGRO
CELDA = 4  # pedacito del logo (en píxeles del logo) que se vuelve un símbolo
SIMBOLOS = '01{}<>;$B=#/*'
VERDES = [(61, 220, 132), (124, 255, 158), (30, 143, 78), (200, 255, 212)]
DESTELLO = (200, 255, 212)
VIDA = 650  # cuánto vive cada símbolo que cae


def main():
    random.seed(2026)  # siempre el mismo video
    logo = Image.open(LOGO).convert('RGBA')
    W, H = logo.size
    escala = (ALTO * 3 // 4) // H  # el logo ocupa ~75 % del alto, en escala entera
    grande = logo.resize((W * escala, H * escala), Image.NEAREST)
    ox, oy = (ANCHO - W * escala) // 2, (ALTO - H * escala) // 2
    s = CELDA * escala
    fuente = ImageFont.truetype(FUENTE, 8 * max(1, round(s * 1.6 / 8)))  # múltiplo de 8: queda nítida

    # Símbolos ya dibujados (sin suavizado) para cada color
    glifos = {}
    for c in VERDES:
        for ch in SIMBOLOS:
            g = Image.new('L', (fuente.size + 4, fuente.size + 4))
            d = ImageDraw.Draw(g)
            d.fontmode = '1'
            d.text((0, 0), ch, font=fuente, fill=255)
            glifos[(c, ch)] = g

    alfa = logo.getchannel('A')
    pedazos = []
    for y in range(0, H, CELDA):
        for x in range(0, W, CELDA):
            if alfa.crop((x, y, x + CELDA, y + CELDA)).getbbox() is None:
                continue
            pedazos.append({
                'x': x, 'y': y,
                'inicio': (y / H) * DESARME * 0.45 + random.random() * DESARME * 0.3,
                'simbolo': random.choice(SIMBOLOS),
                'color': random.choice(VERDES),
                'velocidad': 0.08 + random.random() * 0.12,
                'recorte': grande.crop((x * escala, y * escala, x * escala + s, y * escala + s)),
            })

    carpeta = tempfile.mkdtemp()
    cuadros = TOTAL * FPS // 1000
    for n in range(cuadros):
        t = n * 1000 / FPS
        im = Image.new('RGB', (ANCHO, ALTO), (0, 0, 0))
        if NEGRO <= t < NEGRO + APARECE + QUIETO:
            p = min(1.0, (t - NEGRO) / APARECE)
            paso = int(p * 6) / 6  # aparece en 6 escalones, como una consola vieja
            if paso > 0:
                capa = grande.copy()
                capa.putalpha(capa.getchannel('A').point(lambda a: int(a * paso)))
                im.paste(capa, (ox, oy), capa)
        elif NEGRO + APARECE + QUIETO <= t < NEGRO + APARECE + QUIETO + DESARME:
            d = t - NEGRO - APARECE - QUIETO
            dibujo = ImageDraw.Draw(im)
            for q in pedazos:
                px, py = ox + q['x'] * escala, oy + q['y'] * escala
                if d < q['inicio']:
                    im.paste(q['recorte'], (px, py), q['recorte'])
                    continue
                v = d - q['inicio']
                if v > VIDA:
                    continue
                if v < 90:  # destello antes de volverse código
                    dibujo.rectangle((px, py, px + s - 1, py + s - 1), fill=DESTELLO)
                    continue
                k = max(0.0, 1 - (v - 90) / (VIDA - 90))
                caida = int((v - 90) * q['velocidad'] * escala)
                ch = q['simbolo'] if v % 160 < 80 else SIMBOLOS[(q['x'] + q['y'] + int(v // 80)) % len(SIMBOLOS)]
                c = q['color']
                color = tuple(int(x * k) for x in c)  # sobre negro, desvanecer = oscurecer
                im.paste(color, (px, py + caida), glifos[(c, ch)])
        im.save(os.path.join(carpeta, f'{n:04d}.png'))

    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    subprocess.run([
        'ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(carpeta, '%04d.png'),
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', '-an', SALIDA,
    ], check=True)
    shutil.rmtree(carpeta)
    print(f'Video listo: {SALIDA} ({os.path.getsize(SALIDA) // 1024} KB, {cuadros} cuadros)')


if __name__ == '__main__':
    main()
