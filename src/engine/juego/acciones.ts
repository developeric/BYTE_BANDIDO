// Acciones del jugador fuera de la notebook: empezar un golpe, elegir, teclear códigos y responder la pizarra.

import type { SqlJsStatic } from 'sql.js'
import { primerValor } from '../validador'
import { SOSPECHA } from './reglas'
import type { LineaTerminal, Partida, Resultado } from './tipos'
import { buscarNivel, nivelDesbloqueado, pasoActual, rellenar } from './partida'
import { motivoBloqueo, segun } from './decisiones'
import { avanzar, cobrar, penalizar, resultado, sumarHonor } from './interno'

/** Empieza (o repite) un nivel. */
export function iniciarNivel(p: Partida, id: number): Resultado {
  const nivel = buscarNivel(id)
  if (!nivelDesbloqueado(p, id)) {
    return resultado(p, { salida: [{ tipo: 'error', texto: 'Ese golpe todavía está bloqueado.' }] })
  }
  const n: Partida = { ...p, nivel: id, paso: 0, erroresPaso: 0, erroresNivel: 0, perdonadoEnPaso: false, rejugando: p.completados.includes(id) }
  const dialogo = segun(nivel.escenaIntro, n)
  const primero = nivel.pasos[0]
  if (primero.antes) dialogo.push(...segun(primero.antes, n))
  const salida: LineaTerminal[] = [
    { tipo: 'texto', texto: `=== GOLPE ${nivel.id}: ${nivel.titulo.toUpperCase()} ===` },
    { tipo: 'texto', texto: 'Escribí  ayuda  para ver los comandos.' },
  ]
  if (n.rejugando) salida.push({ tipo: 'texto', texto: '(Golpe repetido: sirve para practicar, pero no suma plata ni cambia tu honor.)' })
  return resultado(n, { dialogo, salida, efectos: ['limpiar'] })
}

/** El jugador elige una opción en la app Objetivos del celular. */
export function elegirOpcion(p: Partida, opcionId: string): Resultado {
  const r = resultado(p)
  const paso = pasoActual(p)
  if (!paso || paso.tipo !== 'eleccion') return r
  const opcion = paso.opciones.find((o) => o.id === opcionId)
  if (!opcion || motivoBloqueo(opcion, p)) return r

  let n: Partida = { ...p, elecciones: { ...p.elecciones, [String(p.nivel)]: opcion.id } }
  if (opcion.efecto && !p.rejugando) {
    const e = opcion.efecto
    n = sumarHonor(n, e.honor)
    n = { ...n, botin: n.botin + e.botin, barrio: Math.max(0, n.barrio + e.barrio) }
    if (e.botin > 0) n = { ...n, robos: [...n.robos, { nivel: p.nivel, victima: opcion.nombre, monto: e.botin, tipo: 'dilema', honor: e.honor }] }
    if (e.botin > 0) r.efectos.push('dinero')
  }
  r.efectos.push(opcion.apagon ? 'apagon' : 'acierto')
  return avanzar(n, r, [...(opcion.alElegir ?? []), ...(paso.despues ?? [])])
}

/** El jugador escribe un código en el teclado de la caja fuerte. */
export function ingresarCodigo(SQL: SqlJsStatic, p: Partida, codigo: string): Resultado {
  const r = resultado(p)
  const paso = pasoActual(p)
  if (!paso || paso.tipo !== 'codigo') return r
  const correcto = String(primerValor(SQL, rellenar(paso.consultaCodigo, p)))
  if (codigo.trim() !== correcto) {
    r.salida.push({ tipo: 'error', texto: `Código ${codigo || '(vacío)'} incorrecto. La alarma parpadea…` })
    r.partida = penalizar(p, SOSPECHA.codigoIncorrecto, r)
    return r
  }
  let n = p
  r.salida.push({ tipo: 'ok', texto: '¡Clic! La caja fuerte se abrió.' })
  r.efectos.push('acierto')
  if (paso.recompensa && !p.rejugando) {
    const { monto, rico, honor } = paso.recompensa
    n = cobrar(n, monto, rico)
    n = sumarHonor(n, honor)
    n = { ...n, robos: [...n.robos, { nivel: p.nivel, victima: 'Caja fuerte', monto, tipo: 'caja', honor }] }
    r.efectos.push('dinero')
  }
  return avanzar(n, r, paso.despues ?? [])
}

/** El jugador responde una pregunta de la pizarra (Golpe 0). Equivocarse no suma sospecha. */
export function responderPregunta(p: Partida, indice: number): Resultado {
  const r = resultado(p)
  const paso = pasoActual(p)
  if (!paso || paso.tipo !== 'pregunta') return r
  if (indice !== paso.correcta) {
    r.salida.push({ tipo: 'error', texto: `"${paso.opciones[indice] ?? '?'}" no es correcto. ${paso.explicacionError}` })
    r.dialogo.push({ personaje: 'selecta', texto: `Casi. ${paso.explicacionError}` })
    r.efectos.push('error')
    r.partida = { ...p, erroresPaso: p.erroresPaso + 1, erroresNivel: p.erroresNivel + 1 }
    return r
  }
  r.salida.push({ tipo: 'ok', texto: `¡Correcto! ${paso.opciones[indice]}.` })
  r.efectos.push('acierto')
  return avanzar(p, r, paso.despues ?? [])
}
