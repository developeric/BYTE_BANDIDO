"""Genera graficos/demo_skitch.html: demo jugable, autónoma (las imágenes van adentro)."""
import base64, json, os
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'graficos') + '/'
def b64(p): return 'data:image/png;base64,' + base64.b64encode(open(G + p, 'rb').read()).decode()
meta = json.load(open(G + 'sprites.json'))
datos = {
    'fondo': b64('fondos/barrio_las_moras.png'), 'claro': b64('personajes/skitch_claro.png'),
    'oscuro': b64('personajes/skitch_oscuro.png'), 'bit': b64('personajes/bit.png'), 'moneda': b64('objetos/moneda.png'),
    'anim': meta['hojas']['skitch']['animaciones'], 'animBit': meta['hojas']['bit']['animaciones'],
}
html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'demo_plantilla.html'), encoding='utf-8').read()
open(G + 'demo_skitch.html', 'w', encoding='utf-8').write(html.replace('__DATOS__', json.dumps(datos)))
print('demo ok')
