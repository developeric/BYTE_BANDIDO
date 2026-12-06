// ============================================================
//  sprites.ts — cómo usar los gráficos de BYTE BANDIDO en el juego.
//  Pensado para React + <canvas>. Lo puede usar Sonnet tal cual.
// ============================================================

/** Datos de sprites.json (solo lo que se usa acá). */
export interface Animacion {
  fila: number
  cuadros: number
  fps: number
}

/** Carga una imagen y espera a que esté lista. */
export function cargarImagen(url: string): Promise<HTMLImageElement> {
  return new Promise((resolver, rechazar) => {
    const img = new Image()
    img.onload = () => resolver(img)
    img.onerror = () => rechazar(new Error(`No se pudo cargar ${url}`))
    img.src = url
  })
}

/**
 * Prepara un canvas para pixel art: resolución base 320x180 y escalado sin
 * suavizado (si no, los píxeles se ven borrosos).
 */
export function prepararCanvas(canvas: HTMLCanvasElement, escala = 4): CanvasRenderingContext2D {
  canvas.width = 320
  canvas.height = 180
  canvas.style.width = `${320 * escala}px`
  canvas.style.height = `${180 * escala}px`
  canvas.style.imageRendering = 'pixelated'
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('El navegador no soporta canvas 2D')
  ctx.imageSmoothingEnabled = false
  return ctx
}

/**
 * Dibuja el cuadro correcto de una animación según el tiempo transcurrido.
 * Las hojas tienen UNA FILA POR ANIMACIÓN (ver sprites.json).
 * Los sprites miran a la derecha; con `haciaIzquierda` se espejan.
 */
export function dibujarAnimacion(
  ctx: CanvasRenderingContext2D,
  hoja: CanvasImageSource,
  anim: Animacion,
  ancho: number,
  alto: number,
  x: number,
  y: number,
  tiempoMs: number,
  haciaIzquierda = false,
): void {
  const cuadro = Math.floor((tiempoMs / 1000) * anim.fps) % anim.cuadros
  const sx = cuadro * ancho
  const sy = anim.fila * alto
  const px = Math.round(x)
  const py = Math.round(y)
  if (haciaIzquierda) {
    ctx.save()
    ctx.translate(px + ancho, py)
    ctx.scale(-1, 1)
    ctx.drawImage(hoja, sx, sy, ancho, alto, 0, 0, ancho, alto)
    ctx.restore()
  } else {
    ctx.drawImage(hoja, sx, sy, ancho, alto, px, py, ancho, alto)
  }
}

// ---------------- Creador de personaje: tono de piel ----------------

export type TonoPiel = 'claro' | 'oscuro'

/**
 * Hay dos hojas ya listas: personajes/skitch_claro.png y skitch_oscuro.png.
 * Lo más simple es elegir la hoja según el tono que eligió el jugador
 * (y guardarlo junto con la partida).
 */
export function hojaDeSkitch(tono: TonoPiel): string {
  return `/graficos/personajes/skitch_${tono}.png`
}

type RGB = [number, number, number]

/**
 * Opcional: para sumar MÁS tonos sin dibujar nada, se parte de
 * personajes/skitch_base.png y se reemplazan sus 3 colores de piel/sombra/pelo.
 * Los colores base están en sprites.json → hojas.skitch.colores_de_tono.base
 */
export function recolorear(img: HTMLImageElement, desde: RGB[], hacia: RGB[]): HTMLCanvasElement {
  const lienzo = document.createElement('canvas')
  lienzo.width = img.width
  lienzo.height = img.height
  const ctx = lienzo.getContext('2d')
  if (!ctx) throw new Error('El navegador no soporta canvas 2D')
  ctx.drawImage(img, 0, 0)
  const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height)
  const p = datos.data
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] === 0) continue
    const k = desde.findIndex(([r, g, b]) => p[i] === r && p[i + 1] === g && p[i + 2] === b)
    if (k >= 0) {
      p[i] = hacia[k][0]
      p[i + 1] = hacia[k][1]
      p[i + 2] = hacia[k][2]
    }
  }
  ctx.putImageData(datos, 0, 0)
  return lienzo
}
