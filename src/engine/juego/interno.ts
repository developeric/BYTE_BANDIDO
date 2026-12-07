// Ayudantes internos del motor: sospecha, honor, reparto y avance de pasos.

import { segun } from './decisiones'
import type { LineaDialogo } from '../../levels'
import { limitarHonor } from '../honor'
import { BONUS_SIN_ERRORES, MULTA_ATRAPADO, PARTE_SKITCH, SOSPECHA } from './reglas'
import type { Partida, Resultado } from './tipos'
import { buscarNivel, formatoPlata, rellenar } from './partida'

export function resultado(partida: Partida, extra: Partial<Omit<Resultado, 'partida'>> = {}): Resultado {
  return { partida, salida: extra.salida ?? [], dialogo: extra.dialogo ?? [], efectos: extra.efectos ?? [], resumen: extra.resumen, pista: extra.pista }
}

/** Suma sospecha (o la perdona con los guantes). Si llega a 100, Skitch es atrapado. */
export function penalizar(p: Partida, cantidad: number, r: Resultado): Partida {
  let n: Partida = { ...p, erroresPaso: p.erroresPaso + 1, erroresNivel: p.erroresNivel + 1 }
  if (n.guantes > 0 && !n.perdonadoEnPaso) {
    r.salida.push({ tipo: 'texto', texto: '(Los guantes silenciosos taparon el ruido: este error no suma sospecha.)' })
    return { ...n, perdonadoEnPaso: true }
  }
  n = { ...n, sospecha: Math.min(100, n.sospecha + cantidad) }
  r.efectos.push('error')
  if (n.sospecha >= 100) {
    const multa = Math.floor(n.botin * MULTA_ATRAPADO)
    n = { ...n, sospecha: SOSPECHA.alSerAtrapado, botin: n.botin - multa, atrapadas: n.atrapadas + 1, erroresPaso: 0, perdonadoEnPaso: false }
    r.efectos.push('atrapado')
    r.dialogo.push(
      { personaje: 'indice', texto: '¡Alto ahí! ¡Policía de Puerto Registro!' },
      { personaje: 'narrador', texto: `Skitch escapa por los techos, pero en la corrida pierde ${formatoPlata(multa)} del botín. La sospecha baja a ${SOSPECHA.alSerAtrapado}.` },
      { personaje: 'selecta', texto: 'Respirá hondo y volvé a intentar ese paso. Sin apuro.' },
    )
  }
  return n
}

export function sumarHonor(p: Partida, delta: number): Partida {
  return { ...p, honor: limitarHonor(p.honor + delta) }
}

/** Reparto Robin Hood (si es rico) o todo para Skitch y el barrio pierde (si lo necesitaba). */
export function cobrar(p: Partida, monto: number, rico: boolean): Partida {
  if (rico) {
    const skitch = Math.round(monto * PARTE_SKITCH)
    return { ...p, botin: p.botin + skitch, barrio: p.barrio + (monto - skitch) }
  }
  return { ...p, botin: p.botin + monto, barrio: Math.max(0, p.barrio - monto) }
}

/** Pasa al paso siguiente (o termina el nivel) y arma el diálogo correspondiente. */
export function avanzar(p: Partida, r: Resultado, dialogoPrevio: LineaDialogo[]): Resultado {
  const nivel = buscarNivel(p.nivel)
  let n: Partida = {
    ...p,
    paso: p.paso + 1,
    sospecha: p.erroresPaso === 0 ? Math.max(0, p.sospecha + SOSPECHA.aciertoPrimerIntento) : p.sospecha,
    erroresPaso: 0,
    perdonadoEnPaso: false,
  }
  r.efectos.push('paso')
  const hecho = nivel.pasos[p.paso]
  if (hecho?.anotar) r.notaSugerida = rellenar(hecho.anotar, n)
  r.dialogo.push(...segun(dialogoPrevio, n))
  if (n.paso < nivel.pasos.length) {
    const sig = nivel.pasos[n.paso]
    if (sig.antes) r.dialogo.push(...segun(sig.antes, n))
    r.partida = n
    return r
  }
  // ---- Nivel completo ----
  const sinErrores = n.erroresNivel === 0
  const bonus = !n.rejugando && sinErrores ? Math.round(nivel.botin * BONUS_SIN_ERRORES) : 0
  const botinFijo = n.rejugando ? 0 : nivel.botin
  n = {
    ...n,
    botin: n.botin + botinFijo + bonus,
    sospecha: Math.max(0, n.sospecha + SOSPECHA.nivelCompleto),
    completados: n.completados.includes(nivel.id) ? n.completados : [...n.completados, nivel.id].sort((a, b) => a - b),
    guantes: Math.max(0, n.guantes - 1),
  }
  r.efectos.push('nivel')
  r.dialogo.push(...segun(nivel.escenaFinal, n))
  // Golpes que terminan con Skitch atrapado: es parte de la historia (sin multa ni sospecha extra).
  if (nivel.trampa) r.efectos.push('atrapado')
  r.resumen = { nivel: nivel.id, titulo: nivel.titulo, botinFijo, bonus, sinErrores, rejugando: n.rejugando, trampa: nivel.trampa }
  r.partida = n
  return r
}
