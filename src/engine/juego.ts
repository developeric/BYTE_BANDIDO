// ============================================================
//  MOTOR DEL JUEGO (funciones puras)
//  Cada acción del jugador entra acá con la partida actual y
//  devuelve la partida nueva + lo que hay que mostrar (salida de
//  la notebook, diálogos, efectos). La interfaz no decide reglas:
//  solo muestra lo que el motor devuelve. Así se puede probar todo
//  sin navegador.
// ============================================================

import type { SqlJsStatic } from 'sql.js'
import { niveles } from '../levels'
import type { LineaDialogo, Nivel, Opcion, Paso } from '../levels'
import type { ResultadoConsulta } from '../db/motor'
import { describirTablas } from '../db/motor'
import { consultaLibre, explicarError, primerValor, textoDelError, validarConsulta } from './validador'
import { finalDelActo1, limitarHonor, multiplicadorPrecio } from './honor'
import { BUZOS, GUANTES_NIVELES, MATE_BAJA_SOSPECHA, PRECIOS } from './tienda'
import type { Buzo } from './tienda'

// ---------------- Constantes de las reglas ----------------

export const SOSPECHA = {
  errorSintaxis: 10,
  resultadoIncorrecto: 15,
  codigoIncorrecto: 15,
  cuentaEquivocada: 10,
  seDioCuenta: 30,
  aciertoPrimerIntento: -10,
  nivelCompleto: -20,
  alSerAtrapado: 30,
} as const

/** Porcentaje máximo que se le puede sacar a alguien rico sin que se dé cuenta. */
export const PORCENTAJE_INVISIBLE = 5
/** Robin Hood: lo que se le roba a un rico se reparte así. */
export const PARTE_SKITCH = 0.3
/** Plata del barrio que llena el Medidor al 100 %. */
export const META_BARRIO = 3_000_000
/** Lo que se pierde del botín al ser atrapado. */
export const MULTA_ATRAPADO = 0.2
/** Bonus por terminar un nivel sin errores. */
export const BONUS_SIN_ERRORES = 0.2

// ---------------- Tipos ----------------

export type TonoPiel = 'claro' | 'oscuro'

export interface Robo {
  nivel: number
  victima: string
  monto: number
  /** necesita / sobra (robo bancario), caja (caja fuerte), dilema (decisión). */
  tipo: 'necesita' | 'sobra' | 'caja' | 'dilema'
  honor: number
}

export interface Partida {
  version: 1
  tono: TonoPiel
  buzo: Buzo
  buzosComprados: Buzo[]
  /** Id del nivel en curso. */
  nivel: number
  /** Índice del paso en curso dentro del nivel. Si es igual a la cantidad de pasos, el nivel terminó. */
  paso: number
  completados: number[]
  botin: number
  barrio: number
  honor: number
  sospecha: number
  /** Opción elegida en cada nivel (clave: id del nivel). */
  elecciones: Record<string, string>
  /** Cuántas pistas se compraron en cada paso (clave: "nivel-paso"). */
  pistas: Record<string, number>
  /** Niveles que quedan con guantes silenciosos. */
  guantes: number
  perdonadoEnPaso: boolean
  erroresPaso: number
  erroresNivel: number
  /** true si se está repitiendo un nivel ya ganado: no suma plata ni honor. */
  rejugando: boolean
  robos: Robo[]
  atrapadas: number
  sonido: boolean
}

export type LineaTerminal =
  | { tipo: 'entrada'; texto: string }
  | { tipo: 'texto'; texto: string }
  | { tipo: 'ok'; texto: string }
  | { tipo: 'error'; texto: string }
  | { tipo: 'tabla'; resultado: ResultadoConsulta }

export type Efecto = 'acierto' | 'error' | 'atrapado' | 'dinero' | 'paso' | 'nivel' | 'limpiar' | 'teclado' | 'pista'

export interface ResumenNivel {
  nivel: number
  titulo: string
  botinFijo: number
  bonus: number
  sinErrores: boolean
  rejugando: boolean
}

export interface Resultado {
  partida: Partida
  salida: LineaTerminal[]
  dialogo: LineaDialogo[]
  efectos: Efecto[]
  resumen?: ResumenNivel
  /** Pista recién comprada (la trae Developeric). */
  pista?: { numero: number; texto: string }
}

// ---------------- Creación y consultas sobre la partida ----------------

export function nuevaPartida(tono: TonoPiel): Partida {
  return {
    version: 1,
    tono,
    buzo: 'violeta',
    buzosComprados: ['violeta'],
    nivel: 0,
    paso: 0,
    completados: [],
    botin: 0,
    barrio: 0,
    honor: 0,
    sospecha: 0,
    elecciones: {},
    pistas: {},
    guantes: 0,
    perdonadoEnPaso: false,
    erroresPaso: 0,
    erroresNivel: 0,
    rejugando: false,
    robos: [],
    atrapadas: 0,
    sonido: true,
  }
}

export function buscarNivel(id: number): Nivel {
  const n = niveles.find((x) => x.id === id)
  if (!n) throw new Error(`No existe el nivel ${id}`)
  return n
}

export function nivelTerminado(p: Partida): boolean {
  return p.paso >= buscarNivel(p.nivel).pasos.length
}

export function pasoActual(p: Partida): Paso | null {
  const n = buscarNivel(p.nivel)
  return p.paso < n.pasos.length ? n.pasos[p.paso] : null
}

export function opcionElegida(p: Partida, nivelId = p.nivel): Opcion | null {
  const id = p.elecciones[String(nivelId)]
  if (!id) return null
  for (const paso of buscarNivel(nivelId).pasos) {
    if (paso.tipo === 'eleccion') {
      const o = paso.opciones.find((x) => x.id === id)
      if (o) return o
    }
  }
  return null
}

/** Reemplaza {variables} con los datos de la opción elegida en el nivel. */
export function rellenar(texto: string, p: Partida): string {
  const vars = opcionElegida(p)?.vars ?? {}
  return texto.replace(/\{(\w+)\}/g, (todo, clave: string) => (clave in vars ? String(vars[clave]) : todo))
}

/** El Golpe 0 (tutorial) siempre se puede jugar y no bloquea a los demás. */
export const ID_TUTORIAL = 0

/** Niveles disponibles: el tutorial, los completados y el primer golpe sin completar. */
export function nivelDesbloqueado(p: Partida, id: number): boolean {
  if (id === ID_TUTORIAL || p.completados.includes(id)) return true
  const primero = niveles.find((n) => n.id !== ID_TUTORIAL && !p.completados.includes(n.id))
  return primero?.id === id
}

export function porcentajeBarrio(p: Partida): number {
  return Math.max(0, Math.min(100, Math.round((p.barrio / META_BARRIO) * 100)))
}

export function formatoPlata(n: number): string {
  const signo = n < 0 ? '-' : ''
  return `${signo}$${Math.abs(Math.round(n)).toLocaleString('es-AR')}`
}

interface CuentaInfo {
  id: number
  vecino_id: number
  saldo: number
}

function cuentaPorId(SQL: SqlJsStatic, id: number): CuentaInfo | null {
  const r = consultaLibre(SQL, `SELECT id, vecino_id, saldo FROM cuentas WHERE id = ${Math.trunc(id)}`)
  if (r.filas.length === 0) return null
  const [cid, vid, saldo] = r.filas[0]
  return { id: Number(cid), vecino_id: Number(vid), saldo: Number(saldo) }
}

function cuentaDeVecino(SQL: SqlJsStatic, vecinoId: number): CuentaInfo | null {
  const r = consultaLibre(SQL, `SELECT id, vecino_id, saldo FROM cuentas WHERE vecino_id = ${Math.trunc(vecinoId)} ORDER BY id LIMIT 1`)
  if (r.filas.length === 0) return null
  const [cid, vid, saldo] = r.filas[0]
  return { id: Number(cid), vecino_id: Number(vid), saldo: Number(saldo) }
}

/** Máximo que se le puede robar a la opción elegida sin problemas. */
export function limiteTransferencia(SQL: SqlJsStatic, opcion: Opcion): { cuenta: CuentaInfo; limite: number } | null {
  const vecinoId = Number(opcion.vars?.vecino_id)
  if (!Number.isFinite(vecinoId)) return null
  const cuenta = cuentaDeVecino(SQL, vecinoId)
  if (!cuenta) return null
  const limite = opcion.etiqueta === 'sobra' ? Math.floor((cuenta.saldo * PORCENTAJE_INVISIBLE) / 100) : cuenta.saldo
  return { cuenta, limite }
}

/** El objetivo del paso actual, listo para mostrar. */
export function objetivoActual(p: Partida): string {
  const paso = pasoActual(p)
  if (!paso) return 'Golpe terminado.'
  switch (paso.tipo) {
    case 'consulta':
    case 'codigo':
      return rellenar(paso.objetivo, p)
    case 'eleccion':
      return `${paso.pregunta} Abrí la app Objetivos del celular y elegí.`
    case 'pregunta':
      return `${paso.pregunta} Respondé en la pizarra.`
    case 'transferencia': {
      const o = opcionElegida(p)
      const regla =
        o?.etiqueta === 'sobra'
          ? `A ${o.nombre} le sobra la plata: para que no se dé cuenta, no te lleves más del ${PORCENTAJE_INVISIBLE} % del saldo.`
          : `A ${o?.nombre ?? 'esa persona'} le podés sacar hasta todo el saldo… pero lo necesita.`
      return `${rellenar(paso.objetivo, p)} ${regla}`
    }
  }
}

export function pistasDisponibles(p: Partida): string[] {
  const paso = pasoActual(p)
  if (!paso || paso.tipo === 'eleccion' || paso.tipo === 'pregunta') return []
  return paso.pistas.map((x) => rellenar(x, p))
}

export function pistasVistas(p: Partida): number {
  return p.pistas[`${p.nivel}-${p.paso}`] ?? 0
}

export function precioPista(p: Partida): number | null {
  const vistas = pistasVistas(p)
  if (pistasDisponibles(p).length === 0 || vistas >= 3) return null
  return Math.round(PRECIOS.pistas[vistas] * multiplicadorPrecio(p.honor))
}

export function precioTienda(p: Partida, base: number): number {
  return Math.round(base * multiplicadorPrecio(p.honor))
}

// ---------------- Ayudantes internos ----------------

function resultado(partida: Partida, extra: Partial<Omit<Resultado, 'partida'>> = {}): Resultado {
  return { partida, salida: extra.salida ?? [], dialogo: extra.dialogo ?? [], efectos: extra.efectos ?? [], resumen: extra.resumen, pista: extra.pista }
}

/** Suma sospecha (o la perdona con los guantes). Si llega a 100, Skitch es atrapado. */
function penalizar(p: Partida, cantidad: number, r: Resultado): Partida {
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

function sumarHonor(p: Partida, delta: number): Partida {
  return { ...p, honor: limitarHonor(p.honor + delta) }
}

/** Reparto Robin Hood (si es rico) o todo para Skitch y el barrio pierde (si lo necesitaba). */
function cobrar(p: Partida, monto: number, rico: boolean): Partida {
  if (rico) {
    const skitch = Math.round(monto * PARTE_SKITCH)
    return { ...p, botin: p.botin + skitch, barrio: p.barrio + (monto - skitch) }
  }
  return { ...p, botin: p.botin + monto, barrio: Math.max(0, p.barrio - monto) }
}

/** Pasa al paso siguiente (o termina el nivel) y arma el diálogo correspondiente. */
function avanzar(p: Partida, r: Resultado, dialogoPrevio: LineaDialogo[]): Resultado {
  const nivel = buscarNivel(p.nivel)
  let n: Partida = {
    ...p,
    paso: p.paso + 1,
    sospecha: p.erroresPaso === 0 ? Math.max(0, p.sospecha + SOSPECHA.aciertoPrimerIntento) : p.sospecha,
    erroresPaso: 0,
    perdonadoEnPaso: false,
  }
  r.efectos.push('paso')
  r.dialogo.push(...dialogoPrevio)
  if (n.paso < nivel.pasos.length) {
    const sig = nivel.pasos[n.paso]
    if (sig.antes) r.dialogo.push(...sig.antes.map((l) => ({ ...l, texto: rellenar(l.texto, n) })))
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
  r.dialogo.push(...nivel.escenaFinal)
  if (nivel.id === 13) r.dialogo.push(...finalDelActo1(n.honor))
  r.resumen = { nivel: nivel.id, titulo: nivel.titulo, botinFijo, bonus, sinErrores, rejugando: n.rejugando }
  r.partida = n
  return r
}

// ---------------- Acciones del jugador ----------------

/** Empieza (o repite) un nivel. */
export function iniciarNivel(p: Partida, id: number): Resultado {
  const nivel = buscarNivel(id)
  if (!nivelDesbloqueado(p, id)) {
    return resultado(p, { salida: [{ tipo: 'error', texto: 'Ese golpe todavía está bloqueado.' }] })
  }
  const n: Partida = { ...p, nivel: id, paso: 0, erroresPaso: 0, erroresNivel: 0, perdonadoEnPaso: false, rejugando: p.completados.includes(id) }
  const dialogo = [...nivel.escenaIntro]
  const primero = nivel.pasos[0]
  if (primero.antes) dialogo.push(...primero.antes)
  const salida: LineaTerminal[] = [
    { tipo: 'texto', texto: `=== GOLPE ${nivel.id}: ${nivel.titulo.toUpperCase()} ===` },
    { tipo: 'texto', texto: 'Escribí  ayuda  para ver los comandos.' },
  ]
  if (n.rejugando) salida.push({ tipo: 'texto', texto: '(Golpe repetido: sirve para practicar, pero no suma plata ni cambia tu honor.)' })
  return resultado(n, { dialogo, salida, efectos: ['limpiar'] })
}

const PALABRAS_SQL = ['select', 'with', 'insert', 'update', 'delete', 'create', 'drop', 'alter', 'pragma', 'explain', 'values', 'replace', 'begin', 'commit', 'rollback']

/** Distancia de edición (cuántas letras hay que cambiar para pasar de a a b). */
function distancia(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
  }
  return d[a.length][b.length]
}

/**
 * ¿Lo que escribió parece SQL? Un SELECT mal escrito ("SELEC") cuenta como SQL
 * (y su error suma sospecha); una palabra cualquiera ("hola") no.
 */
function pareceSQL(comando: string, texto: string): boolean {
  if (PALABRAS_SQL.includes(comando)) return true
  if (/\bfrom\b/i.test(texto)) return true
  return comando.length >= 4 && PALABRAS_SQL.some((k) => k.length >= 5 && distancia(comando, k) <= 2)
}

const AYUDA = [
  'Comandos de la notebook:',
  '  ayuda                        muestra esta lista',
  '  objetivo                     repite lo que hay que hacer',
  '  tablas                       muestra las tablas y sus columnas',
  '  transferir <cuenta> <monto>  roba plata de una cuenta (sin puntos)',
  '  limpiar                      borra la pantalla',
  '  SELECT ...                   cualquier consulta SQL',
  'Enter ejecuta · Shift+Enter nueva línea · flechas ↑↓ historial',
]

/** Procesa lo que el jugador escribió en la notebook. */
export function ejecutarNotebook(SQL: SqlJsStatic, p: Partida, entrada: string): Resultado {
  const texto = entrada.trim()
  const r = resultado(p)
  if (texto === '') return r
  r.salida.push({ tipo: 'entrada', texto })
  const [primera = ''] = texto.split(/\s+/)
  const comando = primera.toLowerCase().replace(/;$/, '')

  switch (comando) {
    case 'ayuda':
    case 'help':
      r.salida.push(...AYUDA.map((t) => ({ tipo: 'texto' as const, texto: t })))
      return r
    case 'limpiar':
    case 'clear':
      r.efectos.push('limpiar')
      return r
    case 'objetivo':
      r.salida.push({ tipo: 'texto', texto: objetivoActual(p) })
      return r
    case 'tablas': {
      const tablas = describirTablas(SQL, buscarNivel(p.nivel).tablas)
      for (const t of tablas) r.salida.push({ tipo: 'texto', texto: `${t.tabla} (${t.columnas.map((c) => c.nombre).join(', ')})` })
      return r
    }
    case 'transferir':
      return transferir(SQL, p, texto, r)
  }

  if (!pareceSQL(comando, texto)) {
    r.salida.push({ tipo: 'error', texto: `Comando desconocido: "${primera}". Escribí  ayuda  para ver la lista.` })
    return r
  }
  return ejecutarSQL(SQL, p, texto, r)
}

function ejecutarSQL(SQL: SqlJsStatic, p: Partida, consulta: string, r: Resultado): Resultado {
  const paso = pasoActual(p)

  // En pasos de consulta, la consulta se evalúa contra el objetivo.
  if (paso && paso.tipo === 'consulta') {
    const v = validarConsulta(SQL, { solucion: rellenar(paso.solucion, p), ordenImporta: paso.ordenImporta }, consulta)
    if (v.resultado && v.resultado.columnas.length > 0) r.salida.push({ tipo: 'tabla', resultado: v.resultado })
    if (v.tipo === 'correcto') {
      r.salida.push({ tipo: 'ok', texto: v.mensaje })
      r.efectos.push('acierto')
      return avanzar(p, r, paso.despues ?? [])
    }
    r.salida.push({ tipo: 'error', texto: v.mensaje })
    if (v.tipo === 'error_sintaxis') r.partida = penalizar(p, SOSPECHA.errorSintaxis, r)
    else if (v.tipo === 'incorrecto') r.partida = penalizar(p, SOSPECHA.resultadoIncorrecto, r)
    return r
  }

  // En los demás pasos, la notebook sirve para explorar libremente.
  try {
    const res = consultaLibre(SQL, consulta)
    if (res.columnas.length > 0) r.salida.push({ tipo: 'tabla', resultado: res })
    else r.salida.push({ tipo: 'texto', texto: 'Listo. (Esta consulta no devuelve una tabla y los cambios no se guardan.)' })
  } catch (e) {
    r.salida.push({ tipo: 'error', texto: explicarError(textoDelError(e)) })
    r.partida = penalizar(p, SOSPECHA.errorSintaxis, r)
  }
  return r
}

function transferir(SQL: SqlJsStatic, p: Partida, texto: string, r: Resultado): Resultado {
  const paso = pasoActual(p)
  const opcion = opcionElegida(p)
  if (!paso || paso.tipo !== 'transferencia' || !opcion) {
    r.salida.push({ tipo: 'error', texto: 'No hay ninguna transferencia para hacer en este momento del golpe.' })
    return r
  }
  const partes = texto.split(/\s+/)
  if (partes.length !== 3) {
    r.salida.push({ tipo: 'error', texto: 'Uso: transferir <id de la cuenta> <monto>   Ejemplo: transferir 2 240000' })
    return r
  }
  const [, cuentaTxt, montoTxt] = partes
  if (!/^\d+$/.test(cuentaTxt)) {
    r.salida.push({ tipo: 'error', texto: `"${cuentaTxt}" no es un número de cuenta. Usá el id de la cuenta (solo números).` })
    return r
  }
  if (!/^\d+$/.test(montoTxt)) {
    r.salida.push({ tipo: 'error', texto: `"${montoTxt}" no es un monto válido. Escribilo solo con números, sin puntos ni signos (ejemplo: 240000).` })
    return r
  }
  const monto = Number(montoTxt)
  if (monto <= 0) {
    r.salida.push({ tipo: 'error', texto: 'El monto tiene que ser mayor que cero.' })
    return r
  }

  const cuenta = cuentaPorId(SQL, Number(cuentaTxt))
  const objetivo = limiteTransferencia(SQL, opcion)
  if (!objetivo) throw new Error(`La opción ${opcion.id} no tiene una cuenta válida`)
  if (!cuenta) {
    r.salida.push({ tipo: 'error', texto: `La cuenta ${cuentaTxt} no existe. El banco registró un intento raro.` })
    r.partida = penalizar(p, SOSPECHA.cuentaEquivocada, r)
    return r
  }
  if (cuenta.id !== objetivo.cuenta.id) {
    r.salida.push({ tipo: 'error', texto: `La cuenta ${cuenta.id} no es de ${opcion.nombre}. El banco registró un intento raro.` })
    r.partida = penalizar(p, SOSPECHA.cuentaEquivocada, r)
    return r
  }
  if (monto > cuenta.saldo) {
    r.salida.push({ tipo: 'error', texto: `Esa cuenta tiene ${formatoPlata(cuenta.saldo)}. No podés sacar más de lo que hay.` })
    r.partida = penalizar(p, SOSPECHA.cuentaEquivocada, r)
    return r
  }
  if (monto > objetivo.limite) {
    r.salida.push({
      tipo: 'error',
      texto: `¡${opcion.nombre} se dio cuenta! ${formatoPlata(monto)} es más del ${PORCENTAJE_INVISIBLE} % de su saldo (máximo ${formatoPlata(objetivo.limite)}). El banco frenó la transferencia.`,
    })
    r.partida = penalizar(p, SOSPECHA.seDioCuenta, r)
    return r
  }

  let n = p
  const rico = opcion.etiqueta === 'sobra'
  if (!p.rejugando) {
    n = cobrar(n, monto, rico)
    n = sumarHonor(n, opcion.honor ?? 0)
    n = { ...n, robos: [...n.robos, { nivel: p.nivel, victima: opcion.nombre, monto, tipo: rico ? 'sobra' : 'necesita', honor: opcion.honor ?? 0 }] }
  }
  r.salida.push({ tipo: 'ok', texto: `Transferencia hecha: ${formatoPlata(monto)} de la cuenta ${cuenta.id} (${opcion.nombre}).` })
  if (rico && !p.rejugando) {
    const parte = Math.round(monto * PARTE_SKITCH)
    r.salida.push({ tipo: 'texto', texto: `Robin Hood: ${formatoPlata(monto - parte)} para el barrio y ${formatoPlata(parte)} para vos.` })
  }
  r.efectos.push('acierto', 'dinero')
  return avanzar(n, r, [...(paso.despues ?? []), ...(opcion.trasRobo ?? [])])
}

/** El jugador elige una opción en la app Objetivos del celular. */
export function elegirOpcion(p: Partida, opcionId: string): Resultado {
  const r = resultado(p)
  const paso = pasoActual(p)
  if (!paso || paso.tipo !== 'eleccion') return r
  const opcion = paso.opciones.find((o) => o.id === opcionId)
  if (!opcion || opcion.bloqueada) return r

  let n: Partida = { ...p, elecciones: { ...p.elecciones, [String(p.nivel)]: opcion.id } }
  if (opcion.efecto && !p.rejugando) {
    const e = opcion.efecto
    n = sumarHonor(n, e.honor)
    n = { ...n, botin: n.botin + e.botin, barrio: Math.max(0, n.barrio + e.barrio) }
    if (e.botin > 0) n = { ...n, robos: [...n.robos, { nivel: p.nivel, victima: opcion.nombre, monto: e.botin, tipo: 'dilema', honor: e.honor }] }
    if (e.botin > 0) r.efectos.push('dinero')
  }
  r.efectos.push('acierto')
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

export type ArticuloTienda = 'mate' | 'guantes'

export function comprarArticulo(p: Partida, articulo: ArticuloTienda): Resultado {
  const r = resultado(p)
  const precio = precioTienda(p, PRECIOS[articulo])
  if (p.botin < precio) {
    r.salida.push({ tipo: 'error', texto: `No te alcanza: cuesta ${formatoPlata(precio)}.` })
    return r
  }
  if (articulo === 'mate') {
    if (p.sospecha === 0) {
      r.salida.push({ tipo: 'error', texto: 'La sospecha ya está en cero. Guardá la plata.' })
      return r
    }
    r.partida = { ...p, botin: p.botin - precio, sospecha: Math.max(0, p.sospecha - MATE_BAJA_SOSPECHA) }
    r.salida.push({ tipo: 'ok', texto: `Un mate cocido con Doña Selecta. La sospecha baja ${MATE_BAJA_SOSPECHA}.` })
  } else {
    r.partida = { ...p, botin: p.botin - precio, guantes: p.guantes + GUANTES_NIVELES }
    r.salida.push({ tipo: 'ok', texto: `Guantes silenciosos: durante ${GUANTES_NIVELES} golpes, el primer error de cada paso no suma sospecha.` })
  }
  r.efectos.push('dinero')
  return r
}

export function comprarBuzo(p: Partida, buzo: Buzo): Resultado {
  const r = resultado(p)
  const info = BUZOS.find((b) => b.id === buzo)
  if (!info) return r
  if (p.buzosComprados.includes(buzo)) {
    r.partida = { ...p, buzo }
    return r
  }
  if (info.requisito) {
    const ok = info.requisito.tipo === 'min' ? p.honor >= info.requisito.honor : p.honor <= info.requisito.honor
    if (!ok) {
      r.salida.push({ tipo: 'error', texto: info.requisito.texto })
      return r
    }
  }
  const precio = precioTienda(p, info.precio)
  if (p.botin < precio) {
    r.salida.push({ tipo: 'error', texto: `No te alcanza: cuesta ${formatoPlata(precio)}.` })
    return r
  }
  r.partida = { ...p, botin: p.botin - precio, buzosComprados: [...p.buzosComprados, buzo], buzo }
  r.salida.push({ tipo: 'ok', texto: `¡Nuevo ${info.nombre.toLowerCase()}!` })
  r.efectos.push('dinero')
  return r
}

/** Siguiente nivel a jugar (el primero sin completar) o null si se terminó el acto. */
export function siguienteNivel(p: Partida): number | null {
  const n = niveles.find((x) => !p.completados.includes(x.id))
  return n ? n.id : null
}
