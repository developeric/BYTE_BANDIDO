# BYTE BANDIDO – Gráficos 8 bits

Todos los gráficos del juego: pixel art original de estilo NES (consola de 8 bits), ambiente nocturno, con **Skitch** como protagonista y el selector de tono de piel.

**Para verlo rápido:** abrí `graficos/demo_skitch.html` en el navegador. Elegí el tono de piel y mové a Skitch con las flechas.

## Reglas de estilo (para que todo combine)

| Regla | Valor |
|---|---|
| Resolución base del juego | **320 × 180** píxeles, escalada ×4 (1280 × 720) |
| Personajes | **16 × 24** (Bit, la paloma: 16 × 16) |
| Tiles | **16 × 16** |
| Paleta | 41 colores fijos (`graficos/paleta.gpl`). No uses colores fuera de la paleta. |
| Contorno | Siempre 1 píxel casi negro (`#0E0A1C`) |
| Luz | La única luz cálida es la de faroles, ventanas y oro. El rojo se usa para la policía, la alarma y el pañuelo de Skitch. |
| Dirección | Todos los sprites miran a **la derecha**. Para la izquierda se espejan por código. |
| Piso | Los personajes pisan en **y = 144** (el borde de arriba de la vereda). |

## Qué hay en cada carpeta

```
graficos/
  personajes/   hojas de animación (una FILA por animación)
  retratos/     caras de 20x20 con marco, para la caja de diálogo
  tiles/        tileset.png (14 tiles en grilla de 6 columnas) + cada tile suelto + farol (16x48)
  objetos/      moneda (gira), caja fuerte, caja abierta, alarma, notebook, bolsa de botín, patrullero
  ui/           logo, caja de diálogo, barra de sospecha, íconos (pista, libreta, tienda, sirena, moneda), números 3x5
  fondos/       escenas armadas + capas para parallax + lluvia
  vista_previa/ todo ampliado ×4 y GIFs animados, solo para mirar
  codigo/       sprites.ts: funciones listas para dibujar y animar en el juego
  sprites.json  el "mapa" de todo: tamaños, filas, cuadros y velocidad de cada animación
  paleta.gpl    la paleta para cargar en LibreSprite
  demo_skitch.html
(los scripts que generan todo están en herramientas/sprites/)
```

### Skitch (protagonista)

Archivos: `skitch_claro.png` y `skitch_oscuro.png` (el creador de personaje solo elige cuál usar). `skitch_base.png` sirve para sumar más tonos por código.

| Fila | Animación | Cuadros | FPS |
|---|---|---|---|
| 0 | quieto (respira) | 2 | 2 |
| 1 | caminar | 4 | 8 |
| 2 | saltar (puño en alto) | 1 | — |
| 3 | festejar | 2 | 4 |
| 4 | susto (tiembla) | 2 | 12 |
| 5 | atrapado (estrellitas) | 2 | 4 |

Look de Skitch: buzo violeta con capucha, antifaz negro, pañuelo rojo y la bolsa del botín en la espalda.

### Resto del elenco (2 cuadros "quieto" cada uno)

`selecta` (Doña Selecta), `indice` (Comisario Índice), `codicia` (Don Clemente Codicia), `prestado` (Pedro Prestado), `vera` (Vera Verdad), `gato` (Gato Cartesiano), `guardia`, `vecino`, `vecina`, y `bit` (paloma: quieto, aleteo, volar).

### Escenas listas (320 × 180)

`pantalla_titulo`, `barrio_las_moras`, `callejon_municipalidad` (con la notebook en el piso, Escena 3 de la intro) y `mansion_prestado`. Para un efecto de profundidad (parallax) usá las 4 capas `capa_*.png` por separado. Las velocidades están en `sprites.json`.

## Cómo abrirlos en LibreSprite

(Los menús de LibreSprite suelen estar en inglés; entre paréntesis va el nombre en inglés.)

1. **Cargar la paleta:** en la barra de colores, botón de opciones de la paleta → *Cargar paleta* (*Load Palette*) → `graficos/paleta.gpl`. Si tu versión no acepta `.gpl`, cargá `graficos/paleta.png`. Así dibujás siempre con los mismos colores.
2. **Abrir un sprite:** *Archivo → Abrir* (*File → Open*) → por ejemplo `personajes/skitch_claro.png`.
3. **Ver la grilla:** *Ver → Grilla → Configuración de grilla* (*View → Grid → Grid Settings*) con ancho 16 y alto 24 (16 × 16 para tiles y Bit). Cada celda es un cuadro.
4. **Editarlo como animación** (opcional): *Archivo → Importar hoja de sprites* (*File → Import Sprite Sheet*), tamaño de cuadro 16 × 24. Para volver a guardarlo como hoja: *Archivo → Exportar hoja de sprites* (*File → Export Sprite Sheet*), en el mismo orden de filas.
5. **Guardar siempre en PNG**, sin cambiar el tamaño de la imagen ni el orden de las filas, porque el juego lee la posición de cada cuadro.

Si dibujás un tono de piel nuevo, usá los colores base de piel, sombra y pelo de `skitch_base.png` (están en `sprites.json`) y recoloreá con `recolorear()` de `codigo/sprites.ts`.

## Cómo usarlos en el juego (para Sonnet)

- Copiá la carpeta `graficos/` dentro de `public/` del proyecto `byte-bandido`.
- Usá un `<canvas>` de 320 × 180 con `imageSmoothingEnabled = false` y CSS `image-rendering: pixelated`. `prepararCanvas()` de `codigo/sprites.ts` ya lo hace.
- `dibujarAnimacion()` elige el cuadro según el tiempo y la info de `sprites.json`.
- **Creador de personaje:** guardá el tono elegido (`'claro' | 'oscuro'`) junto con la partida y cargá `hojaDeSkitch(tono)`.
- Para los textos de diálogos y menús se recomienda una fuente pixel libre, por ejemplo *Press Start 2P* (licencia OFL). El logo ya está dibujado en `ui/logo.png`.

## Regenerar o modificar

Los gráficos están dibujados como texto (cada letra es un color) dentro de `herramientas/sprites/`. Por ejemplo, Skitch está en `skitch.py` y los demás personajes en `npcs.py`. Para cambiar algo, editá el dibujo y corré:

```bash
pip install pillow
sh herramientas/sprites/generar_todo.sh
```

Ojo: esto **borra y vuelve a crear** la carpeta `graficos/`. Si editaste PNGs a mano en LibreSprite, guardalos en otra carpeta antes.

## Licencia

Todo es original, hecho para BYTE BANDIDO. No copia personajes, objetos ni escenarios de otros juegos, así que podés publicarlo.
