// Decisiones con consecuencias: condiciones, diálogos según lo elegido y opciones bloqueadas.

import type { Condicion, LineaDialogo, Opcion } from '../../levels'
import type { Partida } from './tipos'
import { rellenar } from './partida'

/** ¿Se cumple la condición con lo que el jugador hizo hasta ahora? */
export function cumple(c: Condicion | undefined, p: Partida): boolean {
  if (!c) return true
  if ('eligio' in c) {
    const elegida = p.elecciones[String(c.eligio.nivel)]
    return Array.isArray(c.eligio.opcion) ? c.eligio.opcion.includes(elegida) : elegida === c.eligio.opcion
  }
  if ('honorMin' in c) return p.honor >= c.honorMin
  if ('honorMax' in c) return p.honor <= c.honorMax
  if ('todas' in c) return c.todas.every((x) => cumple(x, p))
  if ('alguna' in c) return c.alguna.some((x) => cumple(x, p))
  return !cumple(c.no, p)
}

/** Las líneas de diálogo que corresponden según las decisiones tomadas (con las {variables} completas). */
export function segun(lineas: readonly LineaDialogo[], p: Partida): LineaDialogo[] {
  return lineas.filter((l) => cumple(l.si, p)).map(({ si: _si, ...l }) => ({ ...l, texto: rellenar(l.texto, p) }))
}

/** Por qué no se puede elegir una opción (o null si se puede). */
export function motivoBloqueo(o: Opcion, p: Partida): string | null {
  if (o.bloqueada) return o.bloqueada
  if (o.requiere && !cumple(o.requiere.si, p)) return o.requiere.texto
  return null
}
