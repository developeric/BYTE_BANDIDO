// Pistas: las trae Developeric en su moto.

import type { Partida, Resultado } from './tipos'
import { formatoPlata, pistasDisponibles, pistasVistas, precioPista } from './partida'
import { resultado } from './interno'

/** Lo primero que dice Developeric al llegar (va cambiando). */
const SALUDOS_DEVELOPERIC = [
  '¡Llegó el que sabe! Bajé de la moto solo para esto.',
  '¿Me llamaste? Vine haciendo willy desde el Puerto.',
  'Tranqui, Skitch. Abro la notebook y te paso el dato.',
  'Ahí va el dato, recién salido del horno.',
  'Te lo explico rápido, que dejé la moto en marcha.',
]

/** Compra la siguiente pista del paso actual. La trae Developeric en su moto. */
export function comprarPista(p: Partida): Resultado {
  const r = resultado(p)
  const precio = precioPista(p)
  if (precio === null) {
    r.salida.push({ tipo: 'error', texto: 'No hay más pistas para este paso.' })
    return r
  }
  if (p.botin < precio) {
    r.salida.push({ tipo: 'error', texto: `No te alcanza: la pista cuesta ${formatoPlata(precio)}.` })
    return r
  }
  const clave = `${p.nivel}-${p.paso}`
  const vistas = pistasVistas(p)
  const texto = pistasDisponibles(p)[vistas]
  const totalCompradas = Object.values(p.pistas).reduce((a, b) => a + b, 0)
  r.partida = { ...p, botin: p.botin - precio, pistas: { ...p.pistas, [clave]: vistas + 1 } }
  r.salida.push({ tipo: 'texto', texto: `Pagaste ${formatoPlata(precio)}. Developeric viene en camino con la pista ${vistas + 1}…` })
  r.dialogo.push(
    { personaje: 'developeric', texto: SALUDOS_DEVELOPERIC[totalCompradas % SALUDOS_DEVELOPERIC.length] },
    { personaje: 'developeric', texto: `Pista ${vistas + 1}: ${texto}` },
  )
  r.efectos.push('pista')
  r.pista = { numero: vistas + 1, texto }
  return r
}
