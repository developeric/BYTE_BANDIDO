import { beforeAll, describe, expect, it } from 'vitest'
import type { SqlJsStatic } from 'sql.js'
import { describirTablas, iniciarSql } from '../db/motor'
import { niveles } from '../levels'
import type { Nivel, Opcion } from '../levels'
import { resolverPaso } from '../test/solucionador'
import type { Accion } from '../test/solucionador'
import {
  comprarArticulo,
  comprarBuzo,
  comprarPista,
  ejecutarNotebook,
  elegirOpcion,
  iniciarNivel,
  ingresarCodigo,
  agregarNota,
  borrarNota,
  cumple,
  limiteTransferencia,
  MAX_LARGO_NOTA,
  notasDe,
  motivoBloqueo,
  nivelDesbloqueado,
  nivelTerminado,
  nuevaPartida,
  objetivoActual,
  pasoActual,
  precioPista,
  responderPregunta,
  siguienteNivel,
  SOSPECHA,
} from './juego'
import type { Partida, Resultado } from './juego'
import { LIBRETA } from './libreta'
import { tituloHonor } from './honor'
import { cargar, exportarCodigo, guardar, importarCodigo, validarPartida } from './guardado'
import { consultaLibre, validarConsulta } from './validador'

let SQL: SqlJsStatic
beforeAll(async () => {
  SQL = await iniciarSql()
})

function aplicar(p: Partida, a: Accion): Resultado {
  if (a.tipo === 'notebook') return ejecutarNotebook(SQL, p, a.texto)
  if (a.tipo === 'elegir') return elegirOpcion(p, a.opcion)
  if (a.tipo === 'responder') return responderPregunta(p, a.indice)
  return ingresarCodigo(SQL, p, a.codigo)
}

/** Juega un nivel entero con el solucionador. */
function jugarNivel(p: Partida, id: number, estrategia: 'bueno' | 'malo'): Partida {
  let r = iniciarNivel(p, id)
  let partida = r.partida
  let vueltas = 0
  while (!nivelTerminado(partida)) {
    const accion = resolverPaso(SQL, partida, estrategia)!
    const antes = partida.paso
    r = aplicar(partida, accion)
    partida = r.partida
    expect(partida.paso, `nivel ${id} paso ${antes}: ${JSON.stringify(accion)} → ${JSON.stringify(r.salida.slice(-1))}`).toBe(antes + 1)
    if (++vueltas > 20) throw new Error('bucle')
  }
  return partida
}

function jugarActo(estrategia: 'bueno' | 'malo'): Partida {
  let p = nuevaPartida('oscuro')
  for (const n of niveles) p = jugarNivel(p, n.id, estrategia)
  return p
}

// ------------------------------------------------------------------
describe('datos de los niveles', () => {
  it('Golpe 0 + 27 golpes (Actos 1 y 2), ids 0..27, todos con concepto en la Libreta', () => {
    expect(niveles.map((n) => n.id)).toEqual(Array.from({ length: 28 }, (_, i) => i))
    expect(niveles.filter((n) => n.acto === 2).map((n) => n.id)).toEqual(Array.from({ length: 14 }, (_, i) => i + 14))
    for (const n of niveles) expect(LIBRETA[n.concepto], n.concepto).toBeDefined()
  })

  it('hay variedad: consultas, golpes bancarios, cajas, dilemas y jefe', () => {
    const tipos = new Set(niveles.map((n) => n.tipo))
    expect(tipos).toEqual(new Set(['tutorial', 'consulta', 'banco', 'caja', 'dilema', 'jefe']))
    const pasos = new Set(niveles.flatMap((n) => n.pasos.map((p) => p.tipo)))
    expect(pasos).toEqual(new Set(['consulta', 'eleccion', 'transferencia', 'codigo', 'pregunta']))
  })

  it('las tablas de cada nivel existen y tienen columnas', () => {
    for (const n of niveles) {
      for (const t of describirTablas(SQL, n.tablas)) expect(t.columnas.length, `${n.id} ${t.tabla}`).toBeGreaterThan(0)
    }
  })

  it('a lo sumo una elección por nivel, y una transferencia siempre viene después de una elección', () => {
    for (const n of niveles) {
      const elecciones = n.pasos.filter((p) => p.tipo === 'eleccion')
      expect(elecciones.length).toBeLessThanOrEqual(1)
      const iT = n.pasos.findIndex((p) => p.tipo === 'transferencia')
      if (iT >= 0) expect(n.pasos.findIndex((p) => p.tipo === 'eleccion')).toBeLessThan(iT)
    }
  })

  // Para cada nivel y CADA opción posible: la solución de cada consulta devuelve filas,
  // cada código existe, y cada objetivo de robo tiene cuenta.
  for (const nivel of niveles) {
    it(`nivel ${nivel.id}: todas las combinaciones de elección se pueden resolver`, () => {
      const eleccion = nivel.pasos.find((p) => p.tipo === 'eleccion')
      const opciones: (Opcion | null)[] = eleccion && eleccion.tipo === 'eleccion' ? eleccion.opciones.filter((o) => !o.bloqueada) : [null]
      for (const op of opciones) {
        const p: Partida = { ...nuevaPartida('claro'), nivel: nivel.id, elecciones: op ? { [nivel.id]: op.id } : {} }
        for (const [i, paso] of nivel.pasos.entries()) {
          const q: Partida = { ...p, paso: i }
          expect(objetivoActual(q)).not.toMatch(/\{\w+\}/)
          if (paso.tipo === 'consulta') {
            const sol = paso.solucion.replace(/\{(\w+)\}/g, (_, k: string) => String(op?.vars?.[k]))
            const r = consultaLibre(SQL, sol)
            expect(r.filas.length, `${nivel.id}/${i}`).toBeGreaterThan(0)
            expect(validarConsulta(SQL, { solucion: sol, ordenImporta: paso.ordenImporta }, sol).tipo).toBe('correcto')
            if (paso.ordenImporta) expect(sol.toUpperCase()).toContain('ORDER BY')
          }
          if (paso.tipo === 'codigo') {
            const r = consultaLibre(SQL, paso.consultaCodigo)
            expect(r.filas.length).toBe(1)
            expect(r.filas[0][0]).toMatch(/^\d{4}$/)
          }
          if (paso.tipo === 'transferencia') {
            const l = limiteTransferencia(SQL, op!)
            expect(l, op!.id).not.toBeNull()
            expect(l!.limite).toBeGreaterThan(0)
          }
          if (paso.tipo === 'pregunta') {
            expect(paso.correcta).toBeGreaterThanOrEqual(0)
            expect(paso.correcta).toBeLessThan(paso.opciones.length)
            expect(new Set(paso.opciones).size).toBe(paso.opciones.length)
            for (const f of paso.tabla.filas) expect(f).toHaveLength(paso.tabla.columnas.length)
          }
          if (paso.tipo !== 'eleccion' && paso.tipo !== 'pregunta') expect(paso.pistas).toHaveLength(3)
        }
      }
    })
  }

  it('cada opción de robo bancario tiene vars, honor con el signo correcto y diálogo', () => {
    for (const n of niveles) {
      for (const paso of n.pasos) {
        if (paso.tipo !== 'eleccion') continue
        for (const o of paso.opciones) {
          if (o.bloqueada) continue
          if (o.etiqueta === 'sobra') expect(o.honor!).toBeGreaterThan(0)
          if (o.etiqueta === 'necesita') expect(o.honor!).toBeLessThan(0)
          if (o.etiqueta === 'dilema') expect(o.efecto).toBeDefined()
          else {
            expect(o.vars?.vecino_id ?? o.vars?.cuenta_id).toBeDefined()
            expect(o.trasRobo?.length).toBeGreaterThan(0)
          }
        }
      }
    }
  })

  it('las consultas ingenuas fallan donde corresponde (el nivel enseña algo)', () => {
    const v = (sol: string, intento: string, orden = false) => validarConsulta(SQL, { solucion: sol, ordenImporta: orden }, intento).tipo
    expect(v("SELECT * FROM vecinos WHERE apellido LIKE 'Cod%'", "SELECT * FROM vecinos WHERE apellido = 'Codicia'")).toBe('incorrecto')
    expect(v('SELECT * FROM cajas_fuertes WHERE codigo IS NULL', 'SELECT * FROM cajas_fuertes WHERE codigo = NULL')).toBe('incorrecto')
    expect(v('SELECT direccion, valor FROM casas WHERE valor > 3000000 AND tiene_alarma = 0', 'SELECT direccion, valor FROM casas WHERE valor > 3000000')).toBe('incorrecto')
    expect(v('SELECT DISTINCT barrio FROM casas', 'SELECT barrio FROM casas')).toBe('incorrecto')
    expect(v('SELECT * FROM cuentas ORDER BY saldo DESC', 'SELECT * FROM cuentas ORDER BY saldo', true)).toBe('incorrecto')
  })
})

// ------------------------------------------------------------------
describe('partida completa (Actos 1 y 2)', () => {
  it('camino BUENO: termina los 27 golpes con honor alto y el barrio lleno', () => {
    const p = jugarActo('bueno')
    expect(p.completados).toEqual(niveles.map((n) => n.id))
    expect(siguienteNivel(p)).toBeNull()
    expect(p.honor).toBeGreaterThanOrEqual(60)
    expect(tituloHonor(p.honor).lado).toBe('bueno')
    expect(p.barrio).toBeGreaterThan(2_500_000)
    expect(p.sospecha).toBe(0)
    expect(p.robos.every((r) => r.tipo !== 'necesita')).toBe(true)
  })

  it('camino MALO: termina con honor negativo, más botín y el barrio vacío', () => {
    const bueno = jugarActo('bueno')
    const malo = jugarActo('malo')
    expect(malo.completados).toHaveLength(niveles.length)
    expect(malo.honor).toBeLessThanOrEqual(-60)
    expect(tituloHonor(malo.honor).lado).toBe('malo')
    expect(malo.botin).toBeGreaterThan(bueno.botin)
    // En el Acto 2 hasta el camino malo termina robándole a una empresa fantasma (los ahorros de Lalo ya no están).
    expect(malo.barrio).toBeLessThan(bueno.barrio / 10)
  })

  it('el final del acto cambia según el honor', () => {
    let bueno = jugarActo('bueno')
    bueno = { ...bueno, completados: bueno.completados.filter((x) => x !== 13) }
    const rB = (() => {
      let r = iniciarNivel(bueno, 13)
      while (!nivelTerminado(r.partida)) r = aplicar(r.partida, resolverPaso(SQL, r.partida, 'bueno')!)
      return r
    })()
    expect(rB.dialogo.map((l) => l.texto).join(' ')).toMatch(/orgullosa/)
    expect(rB.resumen?.nivel).toBe(13)
  })
})

// ------------------------------------------------------------------
// ------------------------------------------------------------------
/** Juega desde cero hasta terminar el golpe `hasta`, eligiendo lo indicado en cada golpe (o lo "bueno"). */
function jugarCon(eleccion: Record<number, string>, hasta = 27, estrategia: 'bueno' | 'malo' = 'bueno'): { partida: Partida; ultimo: Resultado } {
  let p = nuevaPartida('claro')
  let ultimo = iniciarNivel(p, 0)
  for (const n of niveles) {
    if (n.id > hasta) break
    ultimo = iniciarNivel(p, n.id)
    p = ultimo.partida
    while (!nivelTerminado(p)) {
      const paso = pasoActual(p)!
      const accion: Accion = paso.tipo === 'eleccion' && eleccion[n.id] ? { tipo: 'elegir', opcion: eleccion[n.id] } : resolverPaso(SQL, p, estrategia)!
      const antes = p.paso
      ultimo = aplicar(p, accion)
      p = ultimo.partida
      expect(p.paso, `golpe ${n.id}: ${JSON.stringify(accion)}`).toBe(antes + 1)
    }
  }
  return { partida: p, ultimo }
}
const textos = (r: Resultado) => r.dialogo.map((l) => l.texto).join(' | ')

describe('Acto 2: decisiones con consecuencias', () => {
  it('el Golpe 22 es una trampa: atrapan a Skitch sin multa', () => {
    const antes = jugarCon({}, 21).partida
    const { partida, ultimo } = jugarCon({}, 22)
    expect(ultimo.efectos).toContain('atrapado')
    expect(ultimo.efectos).toContain('nivel')
    expect(partida.atrapadas).toBe(antes.atrapadas)
    expect(partida.botin).toBeGreaterThan(antes.botin)
    expect(textos(ultimo)).toMatch(/Mamba/)
  })

  it('matar a Lalo pasa fuera de cámara, hunde el honor y Bit se va de la banda', () => {
    const vivo = jugarCon({ 20: 'explicar' }, 20).partida
    let p = jugarCon({ 20: 'explicar' }, 19).partida
    let r = iniciarNivel(p, 20)
    r = aplicar(r.partida, resolverPaso(SQL, r.partida, 'bueno')!)
    const honorAntes = r.partida.honor
    r = elegirOpcion(r.partida, 'silenciar')
    expect(r.efectos).toContain('apagon')
    expect(r.efectos).not.toContain('acierto')
    p = r.partida
    expect(p.honor).toBe(Math.max(-100, honorAntes - 60))
    expect(p.honor).toBeLessThan(vivo.honor)
    expect(cumple({ eligio: { nivel: 20, opcion: 'silenciar' } }, p)).toBe(true)
    // Bit ya no aparece en la escena del Golpe 21
    const bit21 = niveles.find((n) => n.id === 21)!.actores.find((a) => a.sprite === 'bit')!
    expect(cumple(bit21.si, p)).toBe(false)
    expect(cumple(bit21.si, vivo)).toBe(true)
  })

  it('lo que pasó con Lalo cambia el interrogatorio y bloquea opciones después', () => {
    const conLalo = (op: string) => {
      const { partida } = jugarCon({ 20: op }, 22)
      return { partida, intro: textos(iniciarNivel(partida, 23)) }
    }
    expect(conLalo('explicar').intro).toMatch(/buen pibe/)
    expect(conLalo('sobornar').intro).toMatch(/declaró contra vos/)
    const muerto = conLalo('silenciar')
    expect(muerto.intro).toMatch(/sacaron del agua/)
    // En el Golpe 23, "no decir nada" necesita que Bit siga en la banda
    const callar = (niveles.find((n) => n.id === 23)!.pasos.find((x) => x.tipo === 'eleccion') as { opciones: Opcion[] }).opciones.find((o) => o.id === 'callar')!
    expect(motivoBloqueo(callar, muerto.partida)).toMatch(/Bit se fue/)
    expect(motivoBloqueo(callar, conLalo('explicar').partida)).toBeNull()
  })

  it('delatar a Selecta la saca de la historia', () => {
    const { partida } = jugarCon({ 23: 'delatar' }, 24)
    const intro25 = textos(iniciarNivel(partida, 25))
    expect(intro25).toMatch(/No me busques/)
    expect(intro25).not.toMatch(/ventana de atrás/)
    const selecta25 = niveles.find((n) => n.id === 25)!.actores.find((a) => a.sprite === 'selecta')!
    expect(cumple(selecta25.si, partida)).toBe(false)
  })

  it('el final del Acto 2 cambia según lo que hiciste', () => {
    const bueno = jugarCon({ 19: 'vigilar', 20: 'explicar', 23: 'lista', 24: 'vera', 27: 'entregar' })
    const malo = jugarCon({}, 27, 'malo')
    const fB = textos(bueno.ultimo)
    const fM = textos(malo.ultimo)
    expect(fB).toMatch(/La banda del Bit sigue viva/)
    expect(fB).toMatch(/TAPA/)
    expect(fB).toMatch(/grabación del pasillo/)
    expect(fB).not.toMatch(/el Sombra/)
    expect(fM).toMatch(/el Sombra/)
    expect(fM).toMatch(/trituradora/)
    expect(fM).not.toMatch(/sigue viva/)
    expect(malo.ultimo.efectos).toContain('apagon')
    expect(bueno.partida.honor).toBeGreaterThan(malo.partida.honor + 150)
  })
})

describe('notas del celular', () => {
  it('se agregan, no se repiten, se borran y se guardan con la partida', () => {
    let p = nuevaPartida('claro')
    p = agregarNota(p, '  cuenta 77  ')
    p = agregarNota(p, 'cuenta 77')
    p = agregarNota(p, '   ')
    expect(notasDe(p).map((n) => n.texto)).toEqual(['cuenta 77'])
    p = agregarNota(p, 'x'.repeat(500))
    expect(notasDe(p)[1].texto).toHaveLength(MAX_LARGO_NOTA)
    p = borrarNota(p, notasDe(p)[0].id)
    expect(notasDe(p)).toHaveLength(1)
    expect(validarPartida(JSON.parse(JSON.stringify(p)))).not.toBeNull()
    // Las partidas de antes (sin notas) siguen siendo válidas
    const vieja: Record<string, unknown> = { ...nuevaPartida('oscuro') }
    delete vieja.notas
    expect(validarPartida(vieja)).not.toBeNull()
    expect(validarPartida({ ...vieja, notas: 'hola' })).toBeNull()
  })

  it('los datos importantes se sugieren al completar el paso que los descubre', () => {
    const { partida } = jugarCon({}, 14)
    let r = iniciarNivel(partida, 15)
    r = aplicar(r.partida, resolverPaso(SQL, r.partida, 'bueno')!)
    expect(r.notaSugerida).toBeUndefined()
    r = aplicar(r.partida, resolverPaso(SQL, r.partida, 'bueno')!)
    expect(r.notaSugerida).toMatch(/cuenta 77/)
    r = elegirOpcion(r.partida, 'fundacion')
    expect(r.notaSugerida).toBe('Objetivo de esta noche: la Fundación Sonrisa, cuenta 77.')
    expect(niveles.flatMap((n) => n.pasos).filter((x) => x.anotar).length).toBeGreaterThanOrEqual(12)
  })
})

describe('reglas', () => {
  function enPaso(id: number, eleccion?: string): Partida {
    let p: Partida = { ...nuevaPartida('claro'), completados: niveles.filter((n) => n.id < id).map((n) => n.id) }
    p = iniciarNivel(p, id).partida
    if (eleccion) {
      while (pasoActual(p)?.tipo !== 'eleccion') p = aplicar(p, resolverPaso(SQL, p, 'bueno')!).partida
      p = elegirOpcion(p, eleccion).partida
    }
    return p
  }

  it('los niveles se desbloquean en orden; el Golpe 0 siempre está disponible', () => {
    const p = nuevaPartida('claro')
    expect(p.nivel).toBe(0)
    expect(nivelDesbloqueado(p, 0)).toBe(true)
    expect(nivelDesbloqueado({ ...p, completados: [1, 2, 3] }, 0)).toBe(true)
    expect(nivelDesbloqueado({ ...p, completados: [1, 2, 3] }, 4)).toBe(true)
    expect(nivelDesbloqueado(p, 1)).toBe(true)
    expect(nivelDesbloqueado(p, 2)).toBe(false)
    expect(iniciarNivel(p, 5).salida[0]).toMatchObject({ tipo: 'error' })
  })

  it('errores suman sospecha: sintaxis +10, resultado incorrecto +15', () => {
    let p = enPaso(1)
    p = ejecutarNotebook(SQL, p, 'SELEC * FROM vecinos').partida
    expect(p.sospecha).toBe(SOSPECHA.errorSintaxis)
    p = ejecutarNotebook(SQL, p, 'SELECT nombre FROM vecinos').partida
    expect(p.sospecha).toBe(25)
  })

  it('comandos desconocidos y de ayuda no suman sospecha', () => {
    let p = enPaso(1)
    for (const c of ['hola', 'ayuda', 'objetivo', 'tablas', 'limpiar', 'transferir 1 2']) p = ejecutarNotebook(SQL, p, c).partida
    expect(p.sospecha).toBe(0)
    expect(ejecutarNotebook(SQL, p, 'limpiar').efectos).toContain('limpiar')
    expect(ejecutarNotebook(SQL, p, 'tablas').salida.map((l) => ('texto' in l ? l.texto : '')).join()).toMatch(/vecinos \(id, nombre/)
  })

  it('al llegar a 100 de sospecha, Skitch es atrapado: pierde 20 % del botín y vuelve a 30', () => {
    let p = { ...enPaso(1), botin: 100_000, sospecha: 95 }
    const r = ejecutarNotebook(SQL, p, 'SELECT nombre FROM vecinos')
    p = r.partida
    expect(r.efectos).toContain('atrapado')
    expect(p.sospecha).toBe(30)
    expect(p.botin).toBe(80_000)
    expect(p.atrapadas).toBe(1)
    expect(p.paso).toBe(0)
  })

  it('acertar sin errores baja la sospecha; ganar un nivel la baja 20', () => {
    const p = { ...enPaso(1), sospecha: 50 }
    const r = ejecutarNotebook(SQL, p, 'SELECT * FROM vecinos')
    expect(r.partida.sospecha).toBe(20)
    expect(r.resumen?.sinErrores).toBe(true)
    expect(r.partida.botin).toBe(12_000) // 10.000 + 20 % de bonus
  })

  it('guantes silenciosos: el primer error de cada paso no suma', () => {
    let p = { ...enPaso(1), guantes: 2 }
    p = ejecutarNotebook(SQL, p, 'SELECT nombre FROM vecinos').partida
    expect(p.sospecha).toBe(0)
    p = ejecutarNotebook(SQL, p, 'SELECT nombre FROM vecinos').partida
    expect(p.sospecha).toBe(15)
  })

  it('transferir: a un rico, más del 5 % lo delata (+30); el 5 % justo funciona con reparto Robin Hood', () => {
    let p = enPaso(4, 'prestado')
    p = ejecutarNotebook(SQL, p, 'SELECT * FROM cuentas WHERE vecino_id = 2').partida
    expect(pasoActual(p)?.tipo).toBe('transferencia')
    expect(objetivoActual(p)).toMatch(/5 %/)
    const mal = ejecutarNotebook(SQL, p, 'transferir 2 240001')
    expect(mal.partida.sospecha).toBe(SOSPECHA.seDioCuenta)
    expect(mal.salida.at(-1)).toMatchObject({ tipo: 'error' })
    const bien = ejecutarNotebook(SQL, p, 'transferir 2 240000')
    expect(bien.partida.botin).toBe(72_000 + 5_000 + 1_000) // 30 % + botín del nivel + bonus
    expect(bien.partida.barrio).toBe(168_000)
    expect(bien.partida.honor).toBe(15)
    expect(bien.efectos).toContain('nivel')
  })

  it('transferir: a quien lo necesita le podés sacar todo, pero baja el honor y el barrio', () => {
    let p = enPaso(4, 'rosa')
    p = { ...p, barrio: 50_000 }
    p = ejecutarNotebook(SQL, p, 'SELECT * FROM cuentas WHERE vecino_id = 5').partida
    expect(ejecutarNotebook(SQL, p, 'transferir 5 85001').partida.sospecha).toBeGreaterThan(0)
    const r = ejecutarNotebook(SQL, p, 'transferir 5 85000')
    expect(r.partida.honor).toBe(-20)
    expect(r.partida.barrio).toBe(0)
    expect(r.partida.robos.at(-1)).toMatchObject({ tipo: 'necesita', monto: 85_000 })
  })

  it('transferir: cuenta equivocada, inexistente o formato malo', () => {
    let p = enPaso(4, 'tito')
    p = ejecutarNotebook(SQL, p, 'SELECT * FROM cuentas WHERE vecino_id = 6').partida
    expect(ejecutarNotebook(SQL, p, 'transferir 2 1000').salida.at(-1)).toMatchObject({ tipo: 'error', texto: expect.stringMatching(/no es de Tito/) })
    expect(ejecutarNotebook(SQL, p, 'transferir 999 1000').salida.at(-1)).toMatchObject({ texto: expect.stringMatching(/no existe/) })
    const formato = ejecutarNotebook(SQL, p, 'transferir 6 1.000')
    expect(formato.partida.sospecha).toBe(0)
    expect(formato.salida.at(-1)).toMatchObject({ texto: expect.stringMatching(/sin puntos/) })
    expect(ejecutarNotebook(SQL, p, 'transferir 6').salida.at(-1)).toMatchObject({ texto: expect.stringMatching(/Uso/) })
    expect(ejecutarNotebook(SQL, p, 'transferir 6 0').partida.paso).toBe(p.paso)
  })

  it('opciones bloqueadas no se pueden elegir', () => {
    let p = enPaso(7)
    p = ejecutarNotebook(SQL, p, 'SELECT * FROM cuentas ORDER BY saldo DESC').partida
    expect(elegirOpcion(p, 'codicia').partida.paso).toBe(p.paso)
    expect(elegirOpcion(p, 'coimas').partida.paso).toBe(p.paso + 1)
  })

  it('en pasos que no son de consulta, la notebook sirve para explorar sin castigo', () => {
    let p = enPaso(6)
    p = ejecutarNotebook(SQL, p, "SELECT * FROM guardias WHERE turno = 'noche' OR companeros = 0").partida
    expect(pasoActual(p)?.tipo).toBe('codigo')
    const r = ejecutarNotebook(SQL, p, 'SELECT * FROM vecinos')
    expect(r.partida.sospecha).toBe(p.sospecha)
    expect(r.salida.some((l) => l.tipo === 'tabla')).toBe(true)
    expect(ejecutarNotebook(SQL, p, 'SELECT x FROM nada').partida.sospecha).toBe(p.sospecha + 10)
  })

  it('caja fuerte: código incorrecto +15; correcto abre y reparte', () => {
    let p = enPaso(6)
    p = ejecutarNotebook(SQL, p, "SELECT * FROM guardias WHERE turno = 'noche' OR companeros = 0").partida
    expect(ingresarCodigo(SQL, p, '0000').partida.sospecha).toBe(p.sospecha + 15)
    const r = ingresarCodigo(SQL, p, '2048')
    expect(r.partida.barrio).toBe(210_000)
    expect(r.partida.honor).toBe(5)
  })

  it('Golpe 0: la pizarra tiene la misma tabla que la base y equivocarse no suma sospecha', () => {
    const tutorial = niveles.find((n) => n.id === 0)!
    const paso = tutorial.pasos[0]
    if (paso.tipo !== 'pregunta') throw new Error('se esperaba una pregunta')
    const ids = paso.tabla.filas.map((f) => f[0]).join(',')
    const real = consultaLibre(SQL, `SELECT ${paso.tabla.columnas.join(', ')} FROM vecinos WHERE id IN (${ids}) ORDER BY id`)
    expect(real.filas).toEqual(paso.tabla.filas)
    let p = iniciarNivel(nuevaPartida('claro'), 0).partida
    const mal = responderPregunta(p, (paso.correcta + 1) % paso.opciones.length)
    expect(mal.partida.sospecha).toBe(0)
    expect(mal.partida.paso).toBe(0)
    expect(mal.dialogo[0].personaje).toBe('selecta')
    p = responderPregunta(p, paso.correcta).partida
    expect(p.paso).toBe(1)
  })

  it('las pistas las trae Developeric', () => {
    const r = comprarPista({ ...enPaso(1), botin: 50_000 })
    expect(r.efectos).toContain('pista')
    expect(r.pista).toEqual({ numero: 1, texto: expect.stringMatching(/SELECT/) })
    expect(r.dialogo.map((l) => l.personaje)).toEqual(['developeric', 'developeric'])
    expect(r.dialogo[1].texto).toMatch(/^Pista 1:/)
    expect(precioPista(enPaso(0))).toBeNull()
  })

  it('pistas: se compran en orden, cuestan menos con honor alto y más con honor bajo', () => {
    let p = { ...enPaso(1), botin: 100_000 }
    expect(precioPista(p)).toBe(5_000)
    expect(precioPista({ ...p, honor: 30 })).toBe(2_500)
    expect(precioPista({ ...p, honor: -30 })).toBe(7_500)
    for (let i = 0; i < 3; i++) p = comprarPista(p).partida
    expect(p.botin).toBe(100_000 - 5_000 - 12_000 - 25_000)
    expect(precioPista(p)).toBeNull()
    expect(comprarPista({ ...enPaso(1), botin: 0 }).salida[0]).toMatchObject({ tipo: 'error' })
  })

  it('tienda: mate, guantes y buzos con requisito de honor', () => {
    let p = { ...enPaso(1), botin: 300_000, sospecha: 40 }
    p = comprarArticulo(p, 'mate').partida
    expect(p.sospecha).toBe(15)
    p = comprarArticulo(p, 'guantes').partida
    expect(p.guantes).toBe(3)
    expect(comprarBuzo(p, 'dorado').partida.buzo).toBe('violeta')
    expect(comprarBuzo({ ...p, honor: 40 }, 'dorado').partida.buzo).toBe('dorado')
    expect(comprarBuzo({ ...p, honor: -40 }, 'calavera').partida.buzo).toBe('calavera')
    const rojo = comprarBuzo(p, 'rojo').partida
    expect(rojo.buzosComprados).toContain('rojo')
    expect(comprarBuzo({ ...rojo, buzo: 'violeta' }, 'rojo').partida.botin).toBe(rojo.botin) // ya comprado: gratis
  })

  it('repetir un nivel ganado no suma plata ni honor', () => {
    const p = jugarNivel(jugarNivel(nuevaPartida('claro'), 0, 'bueno'), 1, 'bueno')
    const p2 = jugarNivel(jugarNivel(jugarNivel(p, 2, 'bueno'), 3, 'bueno'), 4, 'bueno')
    const repetido = jugarNivel(p2, 4, 'malo')
    expect(repetido.botin).toBe(p2.botin)
    expect(repetido.honor).toBe(p2.honor)
  })
})

// ------------------------------------------------------------------
describe('guardado', () => {
  const memoria = () => {
    const m = new Map<string, string>()
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
  }

  it('guarda y carga una partida en una ranura', () => {
    const a = memoria()
    const p = jugarNivel(nuevaPartida('oscuro'), 1, 'bueno')
    guardar(a, 2, p)
    expect(cargar(a, 2)).toEqual(p)
    expect(cargar(a, 1)).toBeNull()
  })

  it('código de exportación ida y vuelta (con acentos)', () => {
    const p = jugarNivel(nuevaPartida('claro'), 1, 'bueno')
    expect(importarCodigo(exportarCodigo(p))).toEqual(p)
    expect(importarCodigo('basura')).toBeNull()
  })

  it('rechaza partidas rotas sin romper el juego', () => {
    const a = memoria()
    a.setItem('byte-bandido-ranura-1', '{no es json')
    expect(cargar(a, 1)).toBeNull()
    expect(validarPartida({ ...nuevaPartida('claro'), nivel: 99 })).toBeNull()
    expect(validarPartida({ ...nuevaPartida('claro'), tono: 'azul' })).toBeNull()
    expect(validarPartida(nuevaPartida('claro'))).not.toBeNull()
  })
})

// Exporta las soluciones para la prueba en el navegador (la lee el script de Playwright).
describe('soluciones para la prueba en navegador', () => {
  it('genera /tmp/soluciones.json', async () => {
    const fs = await import('node:fs')
    const salida: Record<string, Accion[][]> = {}
    for (const est of ['bueno', 'malo'] as const) {
      let p = nuevaPartida('claro')
      const porNivel: Accion[][] = []
      for (const n of niveles as Nivel[]) {
        let r = iniciarNivel(p, n.id)
        const acciones: Accion[] = []
        while (!nivelTerminado(r.partida)) {
          const a = resolverPaso(SQL, r.partida, est)!
          acciones.push(a)
          r = aplicar(r.partida, a)
        }
        porNivel.push(acciones)
        p = r.partida
      }
      salida[est] = porNivel
      salida[`${est}_final`] = [[{ tipo: 'notebook', texto: JSON.stringify({ honor: p.honor, botin: p.botin, barrio: p.barrio }) }]]
    }
    fs.writeFileSync('/tmp/soluciones.json', JSON.stringify(salida, null, 1))
  })
})
