"""
Tres temas más en la línea de 2, 4 y 5: suaves, con graves, pocos agudos y aire "hacker".
Uso: python3 suaves.py  →  salida/6-…, 7-…, 8-…
"""
import os
import subprocess
from chip import Cancion, arpegio, guardar, seq
from soundtracks import bajo

AQUI = os.path.dirname(os.path.abspath(__file__))


def red_oscura():
    """6. Red oscura: lento y profundo, como entrar a un servidor de noche (La menor, 88 bpm)."""
    c = Cancion(88, 64)
    acordes = ['A2 C3 E3 A3', 'F2 A2 C3 F3', 'D2 F2 A2 D3', 'E2 G#2 B2 E3'] * 4
    c.tono(arpegio(acordes, [0, 2, 1, 3, 2, 1], paso=0.5), ancho=0.5, vol=0.10, legato=0.75, caida=0.25, sostener=0.35)
    raices = ['A', 'F', 'D', 'E'] * 4
    c.tono(bajo(raices, [('R', 2), ('R', 1), ('Q', 1)], oct_baja=1), onda='seno', vol=0.33, legato=0.95, ataque=0.01)
    c.tono(bajo(raices, [('R', 1.5), ('O', .5), ('r', 1), ('R', 1)], oct_baja=2), onda='triangulo', vol=0.30, legato=0.6)
    mel = ('E4:2 A4:1 C5:1 B4:2 A4:1 F4:1 A4:3 G4:.5 F4:.5 G#4:4 '
           'E4:1 A4:1 C5:1 E5:1 D5:2 C5:1 A4:1 F4:2 D4:1 A4:1 B4:2 G#4:2 ')
    m, _ = seq(mel, 32)
    c.tono(m, onda='triangulo', vol=0.30, legato=0.95, ataque=0.03, vibrato=0.006)
    c.tono(m, ancho=0.5, vol=0.05, legato=0.9, ataque=0.05)
    c.bateria('k.......s.......', 8, vol=0.12)
    c.bateria('k.....k.s...h...', 8, inicio=32, vol=0.13)
    c.eco(1.5, 0.3)
    c.suavizar(2600, 2)
    return c


def contrasena():
    """7. Contraseña: un pulso constante de bajo y arpegios bajitos, para pensar la consulta (Fa menor, 98 bpm)."""
    c = Cancion(98, 96)
    prog = ['F3 G#3 C4', 'C#3 F3 G#3', 'G#2 C3 D#3', 'D#3 G3 A#3']
    c.tono(arpegio(prog * 6, [0, 1, 2, 1, 0, 2, 1, 2], paso=0.25), ancho=0.5, vol=0.07, legato=0.5, caida=0.06, sostener=0.3)
    raices = ['F', 'C#', 'G#', 'D#'] * 6
    c.tono(bajo(raices, [('R', .5)] * 8, oct_baja=1), onda='triangulo', vol=0.34, legato=0.55)
    c.tono(bajo(raices, [('R', 4)], oct_baja=1), onda='seno', vol=0.2, legato=0.98)
    mel = ('C5:1.5 G#4:.5 F4:2 G#4:1 A#4:.5 G#4:.5 F4:2 D#4:1.5 F4:.5 G4:1 G#4:1 A#4:3 r:1 '
           'C5:1.5 C#5:.5 C5:1 G#4:1 F4:1 G#4:1 C#5:2 C5:1 G#4:.5 D#4:.5 G#4:2 G4:2 D#4:1 G4:1 ')
    m1, _ = seq(mel, 32)
    c.tono(m1, ancho=0.5, vol=0.11, legato=0.88, ataque=0.02, vibrato=0.005)
    m2, _ = seq(mel, 64)
    c.tono(m2, onda='triangulo', vol=0.30, legato=0.9, ataque=0.02, vibrato=0.005)
    c.tono(m2, ancho=0.5, vol=0.06, legato=0.85, transponer=-12)
    c.bateria('k...h...k.k.h...', 8, vol=0.12)
    c.bateria('k...s...k.k.s..h', 16, inicio=32, vol=0.13)
    c.eco(0.75, 0.2)
    c.suavizar(2800, 2)
    return c


def medianoche():
    """8. Servidor a medianoche: ambiente, acordes largos y un bajo que camina (Mi menor, 80 bpm)."""
    c = Cancion(80, 64)
    acordes = ['E3 G3 B3', 'C3 E3 G3', 'A2 C3 E3', 'B2 D#3 F#3'] * 4
    for i, a in enumerate(acordes):  # colchón: acordes largos y suaves
        for n in a.split():
            m, _ = seq(f'{n}:4', 4 * i)
            c.tono(m, ancho=0.5, vol=0.035, legato=0.98, ataque=0.4, caida=0.5, sostener=0.8)
    raices = ['E', 'C', 'A', 'B'] * 4
    c.tono(bajo(raices, [('R', 1), ('Q', 1), ('O', 1), ('Q', 1)], oct_baja=1), onda='triangulo', vol=0.40, legato=0.8)
    c.tono(bajo(raices, [('R', 4)], oct_baja=1), onda='seno', vol=0.24, legato=0.98)
    c.tono(arpegio([a.replace('3', '4').replace('2', '3') for a in acordes[4:]], [0, 1, 2, 1], paso=0.5, inicio=16),
           ancho=0.25, vol=0.05, legato=0.4, caida=0.05, sostener=0.2)
    mel = ('B4:3 G4:1 E4:2 G4:2 A4:3 B4:1 F#4:4 '
           'G4:2 B4:2 E5:3 D5:1 C5:2 A4:2 B4:4 ')
    m, _ = seq(mel, 32)
    c.tono(m, onda='triangulo', vol=0.32, legato=0.95, ataque=0.05, vibrato=0.007)
    c.tono(m, ancho=0.5, vol=0.045, legato=0.9, ataque=0.08, transponer=12)
    c.bateria('k...............', 4, inicio=16, vol=0.12)
    c.bateria('k.......s.....h.', 8, inicio=32, vol=0.12)
    c.eco(2, 0.35)
    c.suavizar(2400, 2)
    return c


TEMAS = [('6-red-oscura', red_oscura), ('7-contrasena', contrasena), ('8-servidor-a-medianoche', medianoche)]

if __name__ == '__main__':
    salida = os.path.join(AQUI, 'salida')
    os.makedirs(salida, exist_ok=True)
    for nombre, fn in TEMAS:
        x = fn().audio()
        wav = os.path.join(salida, nombre + '.wav')
        guardar(nombre, x, wav)
        mp3 = os.path.join(salida, nombre + '.mp3')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-stream_loop', '1', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '160k', mp3], check=True)
        print(nombre, f'{len(x) / 44100:.1f} s por vuelta')
