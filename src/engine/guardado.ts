// ============================================================
//  GUARDADO: 3 ranuras de partida en el navegador (localStorage)
//  y un código para llevar la partida a otra computadora.
// ============================================================

import { niveles } from '../levels'
import { BUZOS } from './tienda'
import type { Partida } from './juego'

export const RANURAS = [1, 2, 3] as const
export type Ranura = (typeof RANURAS)[number]

const clave = (r: Ranura) => `byte-bandido-ranura-${r}`

/** Interfaz mínima de almacenamiento (en el navegador es localStorage). */
export interface Almacen {
  getItem(k: string): string | null
  setItem(k: string, v: string): void
  removeItem(k: string): void
}

function esNumero(x: unknown): x is number {
  return typeof x === 'number' && Number.isFinite(x)
}

/** Revisa que un objeto sea una partida válida. Si no, devuelve null (nunca rompe el juego). */
export function validarPartida(x: unknown): Partida | null {
  if (!x || typeof x !== 'object') return null
  const p = x as Record<string, unknown>
  const ids = niveles.map((n) => n.id)
  const buzos = BUZOS.map((b) => b.id) as string[]
  if (p.version !== 1) return null
  if (p.tono !== 'claro' && p.tono !== 'oscuro') return null
  if (typeof p.buzo !== 'string' || !buzos.includes(p.buzo)) return null
  if (!Array.isArray(p.buzosComprados) || !p.buzosComprados.every((b) => typeof b === 'string' && buzos.includes(b))) return null
  if (!esNumero(p.nivel) || !ids.includes(p.nivel)) return null
  if (!esNumero(p.paso) || p.paso < 0) return null
  const nivel = niveles.find((n) => n.id === p.nivel)!
  if (p.paso > nivel.pasos.length) return null
  if (!Array.isArray(p.completados) || !p.completados.every((c) => esNumero(c) && ids.includes(c))) return null
  for (const k of ['botin', 'barrio', 'honor', 'sospecha', 'guantes', 'erroresPaso', 'erroresNivel', 'atrapadas'] as const) {
    if (!esNumero(p[k])) return null
  }
  if (typeof p.elecciones !== 'object' || p.elecciones === null) return null
  if (typeof p.pistas !== 'object' || p.pistas === null) return null
  if (!Array.isArray(p.robos)) return null
  for (const k of ['perdonadoEnPaso', 'rejugando', 'sonido'] as const) {
    if (typeof p[k] !== 'boolean') return null
  }
  // Notas del celular: opcionales (las partidas de antes no las tienen)
  if (p.notas !== undefined) {
    if (!Array.isArray(p.notas)) return null
    if (!p.notas.every((n) => n && typeof n === 'object' && esNumero(n.id) && typeof n.texto === 'string' && esNumero(n.golpe))) return null
  }
  return x as Partida
}

export function guardar(almacen: Almacen, ranura: Ranura, p: Partida): void {
  almacen.setItem(clave(ranura), JSON.stringify(p))
}

export function cargar(almacen: Almacen, ranura: Ranura): Partida | null {
  const texto = almacen.getItem(clave(ranura))
  if (!texto) return null
  try {
    return validarPartida(JSON.parse(texto))
  } catch {
    return null
  }
}

export function borrar(almacen: Almacen, ranura: Ranura): void {
  almacen.removeItem(clave(ranura))
}

/** Código para copiar y pegar en otra computadora (texto en base64). */
export function exportarCodigo(p: Partida): string {
  const json = JSON.stringify(p)
  const bytes = new TextEncoder().encode(json)
  let binario = ''
  bytes.forEach((b) => (binario += String.fromCharCode(b)))
  return btoa(binario)
}

export function importarCodigo(codigo: string): Partida | null {
  try {
    const binario = atob(codigo.trim())
    const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0))
    return validarPartida(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}
