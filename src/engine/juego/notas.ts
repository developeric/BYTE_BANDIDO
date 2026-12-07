// Notas del celular: lo que el jugador quiera anotar (cuentas, códigos, fechas…).

import type { Nota, Partida } from './tipos'

export const MAX_NOTAS = 60
export const MAX_LARGO_NOTA = 300

export function notasDe(p: Partida): Nota[] {
  return p.notas ?? []
}

/** Agrega una nota (vacía no; muy larga se corta). Si ya está la misma, no la repite. */
export function agregarNota(p: Partida, texto: string): Partida {
  const limpio = texto.trim().slice(0, MAX_LARGO_NOTA)
  const notas = notasDe(p)
  if (!limpio || notas.some((n) => n.texto === limpio)) return p
  const id = notas.reduce((m, n) => Math.max(m, n.id), 0) + 1
  return { ...p, notas: [...notas, { id, texto: limpio, golpe: p.nivel }].slice(-MAX_NOTAS) }
}

export function borrarNota(p: Partida, id: number): Partida {
  return { ...p, notas: notasDe(p).filter((n) => n.id !== id) }
}
