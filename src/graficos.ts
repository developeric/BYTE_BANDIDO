// ============================================================
//  GRÁFICOS: carga las imágenes y dibuja sprites en el canvas.
//  Todo se dibuja a 320x180 y el CSS lo agranda sin suavizar.
// ============================================================

import type { Fondo, Personaje, SpriteActor } from './levels'
import type { TonoPiel } from './engine/juego'
import { BUZO_BASE, BUZOS } from './engine/tienda'
import type { Buzo } from './engine/tienda'

const BASE = `${import.meta.env.BASE_URL}graficos/`

export const FONDOS: Fondo[] = ['callejon_municipalidad', 'barrio_las_moras', 'guarida_selecta', 'centro_banco', 'mansion_prestado', 'puerto_muelle', 'torre_codicia', 'comisaria']
const SPRITES_NPC: SpriteActor[] = ['selecta', 'bit', 'prestado', 'concejal', 'cocinera', 'vecina', 'vecino', 'vera', 'guardia', 'indice', 'gato', 'codicia', 'lalo', 'mamba']
const RETRATOS = ['skitch_claro', 'skitch_oscuro', 'developeric', 'selecta', 'bit', 'prestado', 'concejal', 'cocinera', 'vecina', 'vecino', 'vera', 'guardia', 'indice', 'codicia', 'gato', 'lalo', 'mamba'] as const
const ICONOS = ['moneda_chica', 'sirena', 'honor_aureola', 'honor_cuernos', 'app_mensajes', 'app_objetivos', 'app_banco', 'app_ajustes', 'tienda', 'libreta', 'pista', 'celular', 'app_notas', 'app_calculadora'] as const

/** Filas de la hoja de Skitch (ver graficos/sprites.json). */
export const ANIM_SKITCH = {
  quieto: { fila: 0, cuadros: 2, fps: 2 },
  caminar: { fila: 1, cuadros: 4, fps: 8 },
  saltar: { fila: 2, cuadros: 1, fps: 1 },
  festejar: { fila: 3, cuadros: 2, fps: 4 },
  susto: { fila: 4, cuadros: 2, fps: 12 },
  atrapado: { fila: 5, cuadros: 2, fps: 4 },
  hackear: { fila: 6, cuadros: 2, fps: 3 },
} as const
export type AnimSkitch = keyof typeof ANIM_SKITCH

export interface Imagenes {
  fondos: Record<Fondo | 'pantalla_titulo', HTMLImageElement>
  skitch: Record<TonoPiel, HTMLImageElement>
  npc: Record<SpriteActor, HTMLImageElement>
  patrullero: HTMLImageElement
  lluvia: HTMLImageElement
  /** Developeric parado (fila 0: quieto, fila 1: con la notebook), 16x24. */
  developeric: HTMLImageElement
  /** Developeric en su moto (fila 0: andar, fila 1: willy), 56x48. */
  developericMoto: HTMLImageElement
  motoEstacionada: HTMLImageElement
}

function cargarImagen(url: string): Promise<HTMLImageElement> {
  return new Promise((resolver, rechazar) => {
    const img = new Image()
    img.onload = () => resolver(img)
    img.onerror = () => rechazar(new Error(`No se pudo cargar ${url}`))
    img.src = url
  })
}

export async function cargarImagenes(): Promise<Imagenes> {
  const fondos = await Promise.all([...FONDOS, 'pantalla_titulo' as const].map(async (f) => [f, await cargarImagen(`${BASE}fondos/${f}.png`)] as const))
  const npc = await Promise.all(SPRITES_NPC.map(async (s) => [s, await cargarImagen(`${BASE}personajes/${s}.png`)] as const))
  const [claro, oscuro, patrullero, lluvia, developeric, developericMoto, motoEstacionada] = await Promise.all([
    cargarImagen(`${BASE}personajes/skitch_claro.png`),
    cargarImagen(`${BASE}personajes/skitch_oscuro.png`),
    cargarImagen(`${BASE}objetos/patrullero.png`),
    cargarImagen(`${BASE}fondos/lluvia.png`),
    cargarImagen(`${BASE}personajes/developeric.png`),
    cargarImagen(`${BASE}personajes/developeric_moto.png`),
    cargarImagen(`${BASE}objetos/moto_estacionada.png`),
  ])
  // Pre-carga de imágenes que se usan como <img> (retratos, íconos).
  await Promise.all([...RETRATOS.map((r) => cargarImagen(urlRetrato(r))), ...ICONOS.map((i) => cargarImagen(urlIcono(i)))])
  return {
    fondos: Object.fromEntries(fondos) as Imagenes['fondos'],
    skitch: { claro, oscuro },
    npc: Object.fromEntries(npc) as Imagenes['npc'],
    patrullero,
    lluvia,
    developeric,
    developericMoto,
    motoEstacionada,
  }
}

export const urlRetrato = (nombre: string) => `${BASE}retratos/${nombre}.png`
export const urlIcono = (nombre: string) => `${BASE}ui/${nombre}.png`
export const urlGrafico = (ruta: string) => `${BASE}${ruta}`

/** Retrato que corresponde a cada personaje que habla. */
export function retratoDe(p: Personaje | 'codicia' | 'vecino', tono: TonoPiel): string | null {
  switch (p) {
    case 'skitch':
      return `skitch_${tono}`
    case 'coimas':
      return 'concejal'
    case 'marga':
      return 'cocinera'
    case 'rosa':
      return 'vecina'
    case 'tito':
    case 'vecino':
      return 'vecino'
    case 'narrador':
      return null
    default:
      return p
  }
}

export const NOMBRES: Record<Personaje, string> = {
  skitch: 'Skitch',
  selecta: 'Doña Selecta',
  bit: 'Bit',
  prestado: 'Pedro Prestado',
  coimas: 'Concejal Coimas',
  marga: 'Marga',
  rosa: 'Rosa',
  tito: 'Tito',
  vera: 'Vera Verdad',
  indice: 'Comisario Índice',
  guardia: 'Guardia',
  developeric: 'Developeric',
  narrador: '',
  gato: 'Gato Cartesiano',
  codicia: 'Clemente Codicia',
  lalo: 'Lalo, el sereno',
  mamba: 'Mamba Ruiz',
}

// ---------------- Recolorear el buzo de Skitch ----------------

const cacheSkitch = new Map<string, HTMLCanvasElement | HTMLImageElement>()

/** Hoja de Skitch con el tono de piel y el buzo elegidos (se calcula una sola vez). */
export function hojaSkitch(imgs: Imagenes, tono: TonoPiel, buzo: Buzo): HTMLCanvasElement | HTMLImageElement {
  const clave = `${tono}-${buzo}`
  const enCache = cacheSkitch.get(clave)
  if (enCache) return enCache
  const original = imgs.skitch[tono]
  const info = BUZOS.find((b) => b.id === buzo)
  if (!info || buzo === 'violeta') {
    cacheSkitch.set(clave, original)
    return original
  }
  const lienzo = document.createElement('canvas')
  lienzo.width = original.width
  lienzo.height = original.height
  const ctx = lienzo.getContext('2d')!
  ctx.drawImage(original, 0, 0)
  const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height)
  const p = datos.data
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] === 0) continue
    for (let k = 0; k < 2; k++) {
      const [r, g, b] = BUZO_BASE[k]
      if (p[i] === r && p[i + 1] === g && p[i + 2] === b) {
        ;[p[i], p[i + 1], p[i + 2]] = info.colores[k]
        break
      }
    }
  }
  ctx.putImageData(datos, 0, 0)
  cacheSkitch.set(clave, lienzo)
  return lienzo
}

/** Dibuja un cuadro de una hoja de sprites (filas = animaciones). */
export function dibujarCuadro(
  ctx: CanvasRenderingContext2D,
  hoja: CanvasImageSource,
  fila: number,
  cuadro: number,
  ancho: number,
  alto: number,
  x: number,
  y: number,
  espejo = false,
): void {
  const px = Math.round(x)
  const py = Math.round(y)
  if (espejo) {
    ctx.save()
    ctx.translate(px + ancho, py)
    ctx.scale(-1, 1)
    ctx.drawImage(hoja, cuadro * ancho, fila * alto, ancho, alto, 0, 0, ancho, alto)
    ctx.restore()
  } else {
    ctx.drawImage(hoja, cuadro * ancho, fila * alto, ancho, alto, px, py, ancho, alto)
  }
}

/** Fondos donde llueve (los de exterior). */
export const FONDOS_CON_LLUVIA: Fondo[] = ['callejon_municipalidad', 'barrio_las_moras', 'centro_banco', 'mansion_prestado', 'puerto_muelle']
