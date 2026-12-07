"""Genera todos los gráficos de BYTE BANDIDO en la carpeta ../graficos (la borra y la vuelve a crear)."""
import json
import os
import shutil
from PIL import Image
from pix import PALETA, TONOS, a_imagen, hoja, escalar, cambiar_tono, espejo, grilla
from skitch import frames_skitch
from npcs import frames_npcs, frames_bit
from developeric import frames_developeric, frames_moto, moto_estacionada, CW as MOTO_W, CH as MOTO_H
from tiles import TILES, FAROL, OBJETOS, ICONOS, MUEBLES
import fondos

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'graficos')
PREV = os.path.join(OUT, 'vista_previa')
shutil.rmtree(OUT, ignore_errors=True)
for d in ['personajes', 'retratos', 'tiles', 'objetos', 'ui', 'fondos', 'vista_previa', 'codigo']:
    os.makedirs(os.path.join(OUT, d))

meta = {'escala_recomendada': 4, 'resolucion_base': [320, 180], 'hojas': {}}


def guardar(img, ruta_rel, previa=True, k=4):
    ruta = os.path.join(OUT, ruta_rel)
    img.save(ruta)
    if previa:
        escalar(img, k).save(os.path.join(PREV, ruta_rel.replace('/', '__')))


def hoja_por_filas(anims, w, h):
    """Una fila por animación; devuelve (imagen, metadatos)."""
    max_frames = max(len(f) for f in anims.values())
    img = Image.new('RGBA', (w * max_frames, h * len(anims)), (0, 0, 0, 0))
    datos = {}
    for fila, (nombre, frames) in enumerate(anims.items()):
        for col, g in enumerate(frames):
            fr = a_imagen(g) if isinstance(g, list) else g
            img.alpha_composite(fr, (col * w, fila * h))
        datos[nombre] = {'fila': fila, 'cuadros': len(frames)}
    return img, datos


FPS = {'notebook': 3, 'andar': 10, 'willy': 10, 'quieto': 2, 'caminar': 8, 'saltar': 1, 'festejar': 4, 'susto': 12, 'atrapado': 4, 'aleteo': 6, 'volar': 8, 'hackear': 3}


def gif(frames_img, ruta_rel, fps, k=6, fondo=(20, 18, 38)):
    cuadros = []
    for f in frames_img:
        base = Image.new('RGBA', f.size, fondo + (255,))
        base.alpha_composite(f)
        cuadros.append(escalar(base, k).convert('P', palette=Image.ADAPTIVE))
    cuadros[0].save(os.path.join(PREV, ruta_rel), save_all=True, append_images=cuadros[1:], duration=int(1000 / fps), loop=0, disposal=2)


# ---------------- SKITCH ----------------
anims = frames_skitch()
base, datos = hoja_por_filas(anims, 16, 24)
guardar(base, 'personajes/skitch_base.png', previa=False)
for tono in TONOS:
    img = cambiar_tono(base, tono)
    guardar(img, f'personajes/skitch_{tono}.png')
    caminar = [cambiar_tono(a_imagen(g), tono) for g in anims['caminar']]
    gif(caminar, f'skitch_{tono}_caminar.gif', 8)
    gif([cambiar_tono(a_imagen(g), tono) for g in anims['festejar']], f'skitch_{tono}_festejar.gif', 4)
for nombre in datos:
    datos[nombre]['fps'] = FPS[nombre]
meta['hojas']['skitch'] = {
    'archivos': {t: f'personajes/skitch_{t}.png' for t in TONOS} | {'base_para_cambiar_tono': 'personajes/skitch_base.png'},
    'cuadro': [16, 24], 'mira_hacia': 'derecha (para la izquierda, espejar)', 'animaciones': datos,
    'colores_de_tono': {'base': {'piel': PALETA['S'], 'sombra': PALETA['s'], 'pelo': PALETA['R']},
                        **{t: {'piel': v[0], 'sombra': v[1], 'pelo': v[2]} for t, v in TONOS.items()}},
}

# ---------------- SECUNDARIOS ----------------
for nombre, an in frames_npcs().items():
    img, d = hoja_por_filas(an, 16, 24)
    for k in d:
        d[k]['fps'] = FPS[k]
    guardar(img, f'personajes/{nombre}.png')
    meta['hojas'][nombre] = {'archivo': f'personajes/{nombre}.png', 'cuadro': [16, 24], 'animaciones': d}
img, d = hoja_por_filas(frames_bit(), 16, 16)
for k in d:
    d[k]['fps'] = FPS[k]
guardar(img, 'personajes/bit.png')
meta['hojas']['bit'] = {'archivo': 'personajes/bit.png', 'cuadro': [16, 16], 'animaciones': d}
gif([a_imagen(g) for g in frames_bit()['volar']], 'bit_volar.gif', 6)

# ---------------- DEVELOPERIC Y SU MOTO ----------------
img, d = hoja_por_filas(frames_developeric(), 16, 24)
for k in d:
    d[k]['fps'] = FPS[k]
guardar(img, 'personajes/developeric.png')
meta['hojas']['developeric'] = {'archivo': 'personajes/developeric.png', 'cuadro': [16, 24], 'animaciones': d}
img, d = hoja_por_filas({k: v for k, v in frames_moto().items() if k != 'estacionada'}, MOTO_W, MOTO_H)
for k in d:
    d[k]['fps'] = FPS[k]
guardar(img, 'personajes/developeric_moto.png')
meta['hojas']['developeric_moto'] = {'archivo': 'personajes/developeric_moto.png', 'cuadro': [MOTO_W, MOTO_H], 'animaciones': d,
                                     'nota': 'Moto con Developeric arriba; las ruedas pisan en la última fila del cuadro.'}
guardar(moto_estacionada(), 'objetos/moto_estacionada.png')
gif(frames_moto()['willy'], 'developeric_willy.gif', 10)

# ---------------- RETRATOS (cabeza 16x16 recortada, para los diálogos) ----------------
def retrato(primer_cuadro, y0):
    img = a_imagen(primer_cuadro).crop((0, y0, 16, y0 + 16))
    marco = Image.new('RGBA', (20, 20), PALETA['K'] + (255,))
    interior = Image.new('RGBA', (18, 18), (36, 28, 68, 255))
    marco.paste(interior, (1, 1))
    marco.alpha_composite(img, (2, 2))
    return marco


retratos = {}
for tono in TONOS:
    g = anims['quieto'][0]
    retratos[f'skitch_{tono}'] = cambiar_tono(retrato(g, 1), tono)
for nombre, an in frames_npcs().items():
    g = an['quieto'][0]
    # primera fila con píxeles = arriba de la cabeza
    y0 = next(i for i, f in enumerate(g) if f.strip('.'))
    retratos[nombre] = retrato(g, max(0, y0 - 1))
retratos['bit'] = retrato(frames_bit()['quieto'][0], 0)
retratos['developeric'] = retrato(frames_developeric()['quieto'][0], 1)
for n, im in retratos.items():
    guardar(im, f'retratos/{n}.png')
meta['retratos'] = {'tamano': [20, 20], 'archivos': {n: f'retratos/{n}.png' for n in retratos}}

# ---------------- TILES ----------------
nombres_tiles = list(TILES)
imgs_tiles = [a_imagen(TILES[n]) for n in nombres_tiles]
COLS = 6
guardar(hoja(imgs_tiles, COLS), 'tiles/tileset.png')
for n, im in zip(nombres_tiles, imgs_tiles):
    guardar(im, f'tiles/{n}.png', previa=False)
guardar(a_imagen(FAROL), 'tiles/farol.png')
for n, g in MUEBLES.items():
    guardar(a_imagen(g), f'objetos/{n}.png', previa=False)
guardar(fondos.marco_celular(), 'ui/celular_marco.png')
meta['tileset'] = {'archivo': 'tiles/tileset.png', 'tile': [16, 16], 'columnas': COLS,
                   'indices': {n: i for i, n in enumerate(nombres_tiles)},
                   'extra': {'farol': {'archivo': 'tiles/farol.png', 'tamano': [16, 48]}},
                   'muebles': {n: f'objetos/{n}.png' for n in MUEBLES}}

# ---------------- OBJETOS ----------------
meta['objetos'] = {}
for n, frames in OBJETOS.items():
    ims = [a_imagen(g) for g in frames]
    guardar(hoja(ims), f'objetos/{n}.png')
    meta['objetos'][n] = {'archivo': f'objetos/{n}.png', 'cuadro': list(ims[0].size), 'cuadros': len(ims)}
gif([a_imagen(g) for g in OBJETOS['moneda']], 'moneda_gira.gif', 8, k=10)
gif([a_imagen(g) for g in OBJETOS['patrullero']], 'patrullero_sirena.gif', 4)

# ---------------- UI ----------------
for n, g in ICONOS.items():
    guardar(a_imagen(g), f'ui/{n}.png')

CAJA = grilla('''
KKKKKKKKKKKKKKKKKKKKKKKK
KWWWWWWWWWWWWWWWWWWWWWWK
KWKKKKKKKKKKKKKKKKKKKKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKXXXXXXXXXXXXXXXXXXKWK
KWKKKKKKKKKKKKKKKKKKKKWK
KWWWWWWWWWWWWWWWWWWWWWWK
KKKKKKKKKKKKKKKKKKKKKKKK
''', 24)
guardar(a_imagen(CAJA), 'ui/caja_dialogo.png')

# Barra de sospecha: marco de 66x10 + 3 colores de relleno (verde, amarillo, rojo)
marco = Image.new('RGBA', (66, 10), (0, 0, 0, 0))
mp = marco.load()
for x in range(66):
    for y in range(10):
        borde_ext = x in (0, 65) or y in (0, 9)
        borde_int = x in (1, 64) or y in (1, 8)
        mp[x, y] = (PALETA['K'] if borde_ext else PALETA['W'] if borde_int else PALETA['X']) + (255,)
guardar(marco, 'ui/barra_sospecha_marco.png')
relleno = Image.new('RGBA', (3, 6))
for i, c in enumerate([PALETA['E'], PALETA['Y'], PALETA['B']]):
    for y in range(6):
        relleno.putpixel((i, y), c + (255,))
guardar(relleno, 'ui/barra_sospecha_colores.png', previa=False)

# Números 3x5 para el HUD (botín)
DIGITOS = ['XXX X.X X.X X.X XXX', '.X. XX. .X. .X. XXX', 'XXX ..X XXX X.. XXX', 'XXX ..X .XX ..X XXX', 'X.X X.X XXX ..X ..X',
           'XXX X.. XXX ..X XXX', 'XXX X.. XXX X.X XXX', 'XXX ..X ..X .X. .X.', 'XXX X.X XXX X.X XXX', 'XXX X.X XXX ..X XXX']
num = Image.new('RGBA', (40, 5), (0, 0, 0, 0))
for d, patron in enumerate(DIGITOS):
    for fy, fila in enumerate(patron.split()):
        for fx, ch in enumerate(fila):
            if ch == 'X':
                num.putpixel((d * 4 + fx, fy), PALETA['W'] + (255,))
guardar(num, 'ui/numeros_3x5.png')

lg = fondos.logo()
guardar(lg, 'ui/logo.png')
from logo_estudio import logo_completo
guardar(logo_completo('B$'), 'ui/logo_estudio.png')
from logo_estudio import notebook as notebook_estudio
guardar(notebook_estudio('B$'), 'ui/logo_estudio_notebook.png')
meta['ui'] = {
    'caja_dialogo': {'archivo': 'ui/caja_dialogo.png', 'nueve_partes_borde': 4},
    'barra_sospecha': {'marco': 'ui/barra_sospecha_marco.png', 'interior': [2, 2, 62, 6],
                       'colores': {'verde_0_39': PALETA['E'], 'amarillo_40_69': PALETA['Y'], 'rojo_70_100': PALETA['B']}},
    'numeros': {'archivo': 'ui/numeros_3x5.png', 'cuadro': [4, 5], 'orden': '0123456789'},
    'iconos': {n: f'ui/{n}.png' for n in ICONOS}, 'logo': 'ui/logo.png',
    'celular_marco': {'archivo': 'ui/celular_marco.png', 'pantalla': [8, 20, 80, 129]},
}

# ---------------- FONDOS ----------------
capas = {'cielo': fondos.cielo(), 'edificios_lejos': fondos.edificios_lejos(), 'edificios_cerca': fondos.edificios_cerca(), 'suelo': fondos.suelo()}
for n, im in capas.items():
    guardar(im, f'fondos/capa_{n}.png')
lluvia = [fondos.lluvia(i) for i in range(3)]
guardar(hoja(lluvia), 'fondos/lluvia.png', previa=False)
escenas = {'pantalla_titulo': fondos.pantalla_titulo(), 'barrio_las_moras': fondos.escena_barrio(),
           'callejon_municipalidad': fondos.escena_callejon(), 'mansion_prestado': fondos.escena_mansion(),
           'guarida_selecta': fondos.escena_guarida(), 'centro_banco': fondos.escena_centro(),
           'puerto_muelle': fondos.escena_puerto(), 'torre_codicia': fondos.escena_torre(), 'comisaria': fondos.escena_comisaria()}
for n, im in escenas.items():
    guardar(im, f'fondos/{n}.png')
meta['fondos'] = {
    'tamano': [320, 180],
    'capas_parallax': {n: {'archivo': f'fondos/capa_{n}.png', 'velocidad': v} for n, v in
                       zip(capas, [0.0, 0.2, 0.6, 1.0])},
    'lluvia': {'archivo': 'fondos/lluvia.png', 'cuadros': 3, 'fps': 12},
    'escenas': {n: f'fondos/{n}.png' for n in escenas},
    'nota_suelo': 'Los personajes pisan en y = 144 (borde superior de la vereda).',
}

# ---------------- PALETA ----------------
colores = [(k, v) for k, v in PALETA.items() if v is not None]
for t, (a, b, c) in TONOS.items():
    colores += [(f'piel_{t}', a), (f'sombra_{t}', b), (f'pelo_{t}', c)]
vistos, unicos = set(), []
for k, v in colores:
    if v not in vistos:
        vistos.add(v)
        unicos.append((k, v))
with open(os.path.join(OUT, 'paleta.gpl'), 'w') as f:
    f.write('GIMP Palette\nName: Byte Bandido\nColumns: 8\n#\n')
    for k, (r, g, b) in unicos:
        f.write(f'{r:3d} {g:3d} {b:3d}\t{k}\n')
pal = Image.new('RGBA', (8 * 8, ((len(unicos) + 7) // 8) * 8))
for i, (_, c) in enumerate(unicos):
    for y in range(8):
        for x in range(8):
            pal.putpixel(((i % 8) * 8 + x, (i // 8) * 8 + y), c + (255,))
guardar(pal, 'paleta.png', previa=False)

with open(os.path.join(OUT, 'sprites.json'), 'w', encoding='utf-8') as f:
    json.dump(meta, f, ensure_ascii=False, indent=2)
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sprites.ts'), os.path.join(OUT, 'codigo', 'sprites.ts'))
print('colores en paleta:', len(unicos))
print('listo')
