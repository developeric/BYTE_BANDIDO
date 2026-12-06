"""Pantalla de muestra: cómo se ve todo junto (320x180, escalada x4)."""
from PIL import Image
from pix import a_imagen, escalar, cambiar_tono, espejo, PALETA
from skitch import frames_skitch
from npcs import frames_npcs, frames_bit
from tiles import OBJETOS, ICONOS
import fondos

import os
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'graficos') + '/'
img = fondos.escena_barrio()
sk = frames_skitch()
npc = frames_npcs()
img.alpha_composite(a_imagen(npc['selecta']['quieto'][0]), (54, 120))
img.alpha_composite(cambiar_tono(a_imagen(sk['caminar'][0]), 'oscuro'), (140, 120))
img.alpha_composite(cambiar_tono(a_imagen(espejo(sk['quieto'][0])), 'claro'), (100, 120))
img.alpha_composite(a_imagen(frames_bit()['volar'][1]), (168, 96))
img.alpha_composite(a_imagen(npc['indice']['quieto'][0]), (262, 120))
img.alpha_composite(a_imagen(OBJETOS['patrullero'][1]), (262, 150))
for x in (200, 210, 220):
    img.alpha_composite(a_imagen(OBJETOS['moneda'][0]), (x, 128))
img.alpha_composite(a_imagen(OBJETOS['bolsa_botin'][0]), (186, 128))

# HUD
hud = Image.new('RGBA', (320, 18), PALETA['X'] + (255,))
for x in range(320):
    hud.putpixel((x, 17), PALETA['W'] + (255,))
img.alpha_composite(hud, (0, 0))
img.alpha_composite(a_imagen(ICONOS['moneda_chica']), (5, 5))
nums = Image.open(G + 'ui/numeros_3x5.png')
for i, d in enumerate('0350'):
    dig = nums.crop((int(d) * 4, 0, int(d) * 4 + 3, 5))
    img.alpha_composite(escalar(dig, 2), (16 + i * 8, 4))
img.alpha_composite(a_imagen(ICONOS['sirena']), (120, 5))
marco = Image.open(G + 'ui/barra_sospecha_marco.png')
img.alpha_composite(marco, (131, 4))
for x in range(2, 2 + 26):
    for y in range(2, 8):
        img.putpixel((131 + x, 4 + y), PALETA['Y'] + (255,))
for i, n in enumerate(['pista', 'libreta', 'tienda']):
    img.alpha_composite(a_imagen(ICONOS[n]).resize((16, 16)), (252 + i * 22, 1))
escalar(img, 4).save(G + 'vista_previa/pantalla_de_juego_muestra.png')

# Elenco completo
orden = ['selecta', 'indice', 'codicia', 'prestado', 'vera', 'gato', 'guardia', 'vecino', 'vecina']
el = Image.new('RGBA', (16 * 12 + 4 * 13, 32), (20, 18, 38, 255))
x = 4
for f in [cambiar_tono(a_imagen(sk['quieto'][0]), 'claro'), cambiar_tono(a_imagen(sk['quieto'][0]), 'oscuro')] + [a_imagen(npc[n]['quieto'][0]) for n in orden]:
    el.alpha_composite(f, (x, 4)); x += 20
el.alpha_composite(a_imagen(frames_bit()['quieto'][0]), (x, 12))
escalar(el, 6).save(G + 'vista_previa/elenco.png')
print('ok')
