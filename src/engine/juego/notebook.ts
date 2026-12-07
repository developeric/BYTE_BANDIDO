// La notebook de Skitch: consultas SQL, comandos y transferencias.

import type { SqlJsStatic } from 'sql.js'
import { describirTablas } from '../../db/motor'
import { consultaLibre, explicarError, textoDelError, validarConsulta } from '../validador'
import { PARTE_SKITCH, PORCENTAJE_INVISIBLE, SOSPECHA } from './reglas'
import type { Partida, Resultado } from './tipos'
import { buscarNivel, formatoPlata, objetivoActual, opcionElegida, pasoActual, rellenar } from './partida'
import { cuentaPorId, limiteTransferencia } from './cuentas'
import { avanzar, cobrar, penalizar, resultado, sumarHonor } from './interno'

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
