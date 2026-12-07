#!/bin/sh
# Regenera todos los gráficos y los copia al juego (public/graficos).
# Necesita Python 3 y Pillow:  pip install pillow
set -e
cd "$(dirname "$0")"
python3 build.py
python3 mockup.py
python3 demo.py
rm -rf ../../public/graficos
cp -r ../graficos ../../public/graficos
rm -rf ../../public/graficos/vista_previa ../../public/graficos/codigo ../../public/graficos/demo_skitch.html
# Logos de redes que pasó Eric (ya pixelados, se copian tal cual)
cp redes/*.png ../../public/graficos/ui/
echo "Gráficos copiados a public/graficos"
