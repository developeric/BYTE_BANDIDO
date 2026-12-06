// ============================================================
//  SEED: los datos inventados de Puerto Registro.
//
//  "Seed" (semilla) = un script que llena la base siempre con
//  LOS MISMOS datos. Lo importante para la historia está escrito
//  a mano (personajes, cuentas, cajas fuertes, eventos) y el resto
//  de la ciudad se genera con un azar de semilla fija: parece azar
//  pero sale siempre igual. Así la respuesta de cada nivel no cambia.
//
//  Tablas con datos (Acto 1): vecinos, casas, guardias, cuentas,
//  eventos, cajas_fuertes. Las demás existen pero están vacías
//  hasta que se construyan los Actos 2 y 3.
// ============================================================

import type { Database } from 'sql.js'

// ---------- Generador de números al azar con semilla ----------

/** Devuelve una función que da números entre 0 y 1, siempre en el mismo orden. */
export function crearAzar(semilla: number): () => number {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function entero(azar: () => number, min: number, max: number): number {
  return min + Math.floor(azar() * (max - min + 1))
}

function elegir<T>(azar: () => number, lista: readonly T[]): T {
  return lista[Math.floor(azar() * lista.length)]
}

// ---------- Tipos de las filas ----------

export interface Vecino {
  id: number
  nombre: string
  apellido: string
  barrio: string
  ocupacion: string
  telefono: string
  estafado: 0 | 1
}

export interface Casa {
  id: number
  direccion: string
  barrio: string
  duenio_id: number
  valor: number
  tiene_alarma: 0 | 1
  tiene_perro: 0 | 1
}

export interface Guardia {
  id: number
  nombre: string
  apellido: string
  casa_id: number
  turno: 'mañana' | 'tarde' | 'noche'
  companeros: number
  antiguedad: number
}

export interface Cuenta {
  id: number
  vecino_id: number
  banco: string
  saldo: number
  descripcion: string
}

export interface Evento {
  id: number
  nombre: string
  barrio: string
  fecha: string
  hora: number
  organizador_id: number | null
}

export interface CajaFuerte {
  id: number
  casa_id: number
  codigo: string | null
  contenido: string
  valor: number
}

// ---------- Personajes con id fijo (los niveles dependen de esto) ----------

export const BARRIOS = ['Las Moras', 'Centro', 'Puerto', 'Barrio Norte', 'Zona Industrial'] as const

export const ID = {
  codicia: 1,
  prestado: 2,
  skitch: 3,
  selecta: 4,
  rosa: 5,
  tito: 6,
  vera: 7,
  hugo: 8,
  marta: 9,
  coimas: 10,
  marga: 11,
  bruno: 12,
  rita: 13,
} as const

export const CASA_PRESTADO = 13
export const CASA_COIMAS = 14

const VECINOS_FIJOS: readonly Vecino[] = [
  { id: 1, nombre: 'Clemente', apellido: 'Codicia', barrio: 'Centro', ocupacion: 'Empresario', telefono: '555-0001', estafado: 0 },
  { id: 2, nombre: 'Pedro', apellido: 'Prestado', barrio: 'Las Moras', ocupacion: 'Prestamista', telefono: '555-0002', estafado: 0 },
  { id: 3, nombre: 'Skitch', apellido: 'Sombra', barrio: 'Las Moras', ocupacion: 'Portero', telefono: '555-0003', estafado: 0 },
  { id: 4, nombre: 'Selecta', apellido: 'Fuentes', barrio: 'Las Moras', ocupacion: 'Jubilada', telefono: '555-0004', estafado: 0 },
  { id: 5, nombre: 'Rosa', apellido: 'Benítez', barrio: 'Las Moras', ocupacion: 'Jubilada', telefono: '555-0005', estafado: 1 },
  { id: 6, nombre: 'Tito', apellido: 'Gómez', barrio: 'Las Moras', ocupacion: 'Kiosquero', telefono: '555-0006', estafado: 1 },
  { id: 7, nombre: 'Vera', apellido: 'Verdad', barrio: 'Centro', ocupacion: 'Periodista', telefono: '555-0007', estafado: 0 },
  { id: 8, nombre: 'Hugo', apellido: 'Benítez', barrio: 'Las Moras', ocupacion: 'Albañil', telefono: '555-0008', estafado: 1 },
  { id: 9, nombre: 'Marta', apellido: 'Benítez', barrio: 'Las Moras', ocupacion: 'Docente', telefono: '555-0009', estafado: 0 },
  { id: 10, nombre: 'Fermín', apellido: 'Coimas', barrio: 'Centro', ocupacion: 'Concejal', telefono: '555-0010', estafado: 0 },
  { id: 11, nombre: 'Marga', apellido: 'Díaz', barrio: 'Puerto', ocupacion: 'Cocinera', telefono: '555-0011', estafado: 0 },
  { id: 12, nombre: 'Bruno', apellido: 'Codicia', barrio: 'Centro', ocupacion: 'Gerente', telefono: '555-0012', estafado: 0 },
  { id: 13, nombre: 'Rita', apellido: 'Codazzi', barrio: 'Barrio Norte', ocupacion: 'Abogada', telefono: '555-0013', estafado: 0 },
]

// Nombres para los vecinos "de relleno". Se evitan los nombres y apellidos de
// los personajes para que cada pista tenga una sola respuesta.
const NOMBRES_M = ['Juan', 'Carlos', 'Luis', 'Jorge', 'Miguel', 'Diego', 'Sergio', 'Raúl', 'Martín', 'Pablo', 'Nicolás', 'Fernando', 'Andrés', 'Ramón', 'Gustavo', 'Oscar']
const NOMBRES_F = ['María', 'Ana', 'Laura', 'Silvia', 'Carmen', 'Paula', 'Marcela', 'Julia', 'Claudia', 'Elena', 'Gabriela', 'Lucía', 'Mónica', 'Beatriz', 'Norma', 'Teresa']
const APELLIDOS = ['García', 'Rodríguez', 'López', 'Martínez', 'Pérez', 'Sánchez', 'Romero', 'Torres', 'Ramírez', 'Flores', 'Acosta', 'Medina', 'Herrera', 'Suárez', 'Aguirre', 'Giménez', 'Gutiérrez', 'Peralta', 'Rojas', 'Molina', 'Ortiz', 'Silva', 'Castro', 'Vega', 'Ríos', 'Ibarra', 'Domínguez', 'Cabrera', 'Navarro']
const OCUPACIONES: ReadonlyArray<readonly [string, string]> = [
  ['Comerciante', 'Comerciante'],
  ['Docente', 'Docente'],
  ['Taxista', 'Taxista'],
  ['Electricista', 'Electricista'],
  ['Contador', 'Contadora'],
  ['Mecánico', 'Mecánica'],
  ['Cocinero', 'Cocinera'],
  ['Jubilado', 'Jubilada'],
  ['Pescador', 'Pescadora'],
  ['Carpintero', 'Carpintera'],
  ['Enfermero', 'Enfermera'],
  ['Panadero', 'Panadera'],
  ['Plomero', 'Plomera'],
]

const CANTIDAD_VECINOS = 60

// ---------- Generadores (funciones puras: no tocan la base) ----------

export function generarVecinos(): Vecino[] {
  const azar = crearAzar(2026)
  const vecinos: Vecino[] = VECINOS_FIJOS.map((v) => ({ ...v }))
  const usados = new Set(vecinos.map((v) => `${v.nombre} ${v.apellido}`))
  const telefonos = new Set(vecinos.map((v) => v.telefono))

  while (vecinos.length < CANTIDAD_VECINOS) {
    const esMujer = azar() < 0.5
    const nombre = elegir(azar, esMujer ? NOMBRES_F : NOMBRES_M)
    const apellido = elegir(azar, APELLIDOS)
    const nombreCompleto = `${nombre} ${apellido}`
    if (usados.has(nombreCompleto)) continue
    usados.add(nombreCompleto)

    const [oficioM, oficioF] = elegir(azar, OCUPACIONES)
    const esJubilado = oficioM === 'Jubilado'
    const estafado: 0 | 1 = azar() < (esJubilado ? 0.7 : 0.1) ? 1 : 0
    let telefono: string
    do {
      telefono = `555-${String(entero(azar, 1000, 9999))}`
    } while (telefonos.has(telefono))
    telefonos.add(telefono)

    vecinos.push({
      id: vecinos.length + 1,
      nombre,
      apellido,
      barrio: elegir(azar, BARRIOS),
      ocupacion: esMujer ? oficioF : oficioM,
      telefono,
      estafado,
    })
  }
  return vecinos
}

const CALLES = ['Calle Gaviotas', 'Av. Muelle Viejo', 'Calle de los Faroles', 'Pasaje del Ancla', 'Av. Libertad', 'Calle del Faro', 'Calle Mareas', 'Av. Costanera', 'Calle Los Pinos', 'Pasaje Corales', 'Calle Timón', 'Av. Central', 'Calle Brújula']
const CANTIDAD_CASAS = 80
// Las 12 propiedades de Codicia (ids 1 a 12): 5 en Centro, 4 en Puerto, 3 en Zona Industrial.
const BARRIOS_CODICIA = ['Centro', 'Centro', 'Centro', 'Centro', 'Centro', 'Puerto', 'Puerto', 'Puerto', 'Puerto', 'Zona Industrial', 'Zona Industrial', 'Zona Industrial']

export function generarCasas(vecinos: readonly Vecino[]): Casa[] {
  const azar = crearAzar(1999)
  const casas: Casa[] = []
  const valoresUsados = new Set<number>([12_500_000, 8_900_000])
  const direccionesUsadas = new Set<string>(['Calle Los Ceibos 1200', 'Av. Central 900'])

  // Todos los valores son distintos entre sí: así los ORDER BY no tienen empates.
  const valorUnico = (min: number, max: number): number => {
    let valor: number
    do {
      valor = entero(azar, min / 10_000, max / 10_000) * 10_000
    } while (valoresUsados.has(valor))
    valoresUsados.add(valor)
    return valor
  }
  const direccionUnica = (): string => {
    let direccion: string
    do {
      direccion = `${elegir(azar, CALLES)} ${entero(azar, 10, 190) * 10}`
    } while (direccionesUsadas.has(direccion))
    direccionesUsadas.add(direccion)
    return direccion
  }

  for (const barrio of BARRIOS_CODICIA) {
    casas.push({ id: casas.length + 1, direccion: direccionUnica(), barrio, duenio_id: ID.codicia, valor: valorUnico(4_800_000, 9_800_000), tiene_alarma: 1, tiene_perro: azar() < 0.5 ? 1 : 0 })
  }
  // Casa 13: la mansión Prestado (la más cara de todas).
  casas.push({ id: CASA_PRESTADO, direccion: 'Calle Los Ceibos 1200', barrio: 'Las Moras', duenio_id: ID.prestado, valor: 12_500_000, tiene_alarma: 1, tiene_perro: 1 })
  // Casa 14: la casa del concejal Coimas.
  casas.push({ id: CASA_COIMAS, direccion: 'Av. Central 900', barrio: 'Centro', duenio_id: ID.coimas, valor: 8_900_000, tiene_alarma: 1, tiene_perro: 0 })

  const duenios = vecinos.filter((v) => !([ID.codicia, ID.prestado, ID.coimas] as number[]).includes(v.id))
  while (casas.length < CANTIDAD_CASAS) {
    const duenio = elegir(azar, duenios)
    casas.push({
      id: casas.length + 1,
      direccion: direccionUnica(),
      barrio: duenio.barrio,
      duenio_id: duenio.id,
      valor: valorUnico(900_000, 6_500_000),
      tiene_alarma: azar() < 0.4 ? 1 : 0,
      tiene_perro: azar() < 0.35 ? 1 : 0,
    })
  }
  return casas
}

const TURNOS = ['mañana', 'tarde', 'noche'] as const

export function generarGuardias(): Guardia[] {
  const azar = crearAzar(77)
  const guardias: Guardia[] = [
    // La mansión Prestado: un solo guardia de noche.
    { id: 1, nombre: 'Ramón', apellido: 'Ramírez', casa_id: CASA_PRESTADO, turno: 'noche', companeros: 0, antiguedad: 2 },
    { id: 2, nombre: 'Oscar', apellido: 'Peralta', casa_id: CASA_PRESTADO, turno: 'mañana', companeros: 1, antiguedad: 15 },
    { id: 3, nombre: 'Julia', apellido: 'Vega', casa_id: CASA_PRESTADO, turno: 'tarde', companeros: 1, antiguedad: 8 },
    // La casa del concejal: el guardia dormilón.
    { id: 4, nombre: 'Diego', apellido: 'Molina', casa_id: CASA_COIMAS, turno: 'noche', companeros: 0, antiguedad: 1 },
    { id: 5, nombre: 'Laura', apellido: 'Silva', casa_id: CASA_COIMAS, turno: 'mañana', companeros: 1, antiguedad: 10 },
  ]
  const nombres = [...NOMBRES_M, ...NOMBRES_F]
  const usados = new Set(guardias.map((g) => `${g.nombre} ${g.apellido}`))
  while (guardias.length < 25) {
    const nombre = elegir(azar, nombres)
    const apellido = elegir(azar, APELLIDOS)
    if (usados.has(`${nombre} ${apellido}`)) continue
    usados.add(`${nombre} ${apellido}`)
    let casa: number
    do {
      casa = entero(azar, 1, CANTIDAD_CASAS)
    } while (casa === CASA_PRESTADO || casa === CASA_COIMAS)
    guardias.push({
      id: guardias.length + 1,
      nombre,
      apellido,
      casa_id: casa,
      turno: elegir(azar, TURNOS),
      companeros: entero(azar, 0, 3),
      antiguedad: entero(azar, 0, 30),
    })
  }
  return guardias
}

const CUENTAS_FIJAS: ReadonlyArray<Omit<Cuenta, 'id'>> = [
  { vecino_id: 1, banco: 'Banco Codicia', saldo: 98_500_000, descripcion: 'Cuenta empresarial' },
  { vecino_id: 2, banco: 'Banco Usura', saldo: 4_800_000, descripcion: 'Ganancias de préstamos' },
  { vecino_id: 3, banco: 'Banco del Puerto', saldo: 1_200, descripcion: 'Cuenta sueldo' },
  { vecino_id: 4, banco: 'Caja Popular', saldo: 52_000, descripcion: 'Jubilación' },
  { vecino_id: 5, banco: 'Caja Popular', saldo: 85_000, descripcion: 'Jubilación' },
  { vecino_id: 6, banco: 'Banco del Puerto', saldo: 120_000, descripcion: 'Ahorros del kiosco' },
  { vecino_id: 7, banco: 'Banco del Puerto', saldo: 310_000, descripcion: 'Cuenta sueldo' },
  { vecino_id: 8, banco: 'Caja Popular', saldo: 64_000, descripcion: 'Cuenta sueldo' },
  { vecino_id: 9, banco: 'Banco del Puerto', saldo: 230_000, descripcion: 'Cuenta sueldo' },
  { vecino_id: 10, banco: 'Banco Codicia', saldo: 12_400_000, descripcion: 'Gastos de representación' },
  { vecino_id: 11, banco: 'Caja Popular', saldo: 7_500_000, descripcion: 'Fondos del Comedor Los Gurises' },
  { vecino_id: 12, banco: 'Banco Codicia', saldo: 2_900_000, descripcion: 'Cuenta sueldo' },
  { vecino_id: 13, banco: 'Banco Usura', saldo: 1_750_000, descripcion: 'Honorarios' },
]

/** Una cuenta por vecino; el id de la cuenta es igual al id del vecino. */
export function generarCuentas(vecinos: readonly Vecino[]): Cuenta[] {
  const azar = crearAzar(4242)
  const usados = new Set(CUENTAS_FIJAS.map((c) => c.saldo))
  const cuentas: Cuenta[] = CUENTAS_FIJAS.map((c) => ({ id: c.vecino_id, ...c }))
  for (const v of vecinos) {
    if (v.id <= CUENTAS_FIJAS.length) continue
    let saldo: number
    do {
      // Los vecinos comunes nunca superan los 2,5 millones (el ranking de ricos queda fijo).
      saldo = entero(azar, 4, 250) * 10_000
    } while (usados.has(saldo))
    usados.add(saldo)
    const jubilado = v.ocupacion.startsWith('Jubilad')
    cuentas.push({
      id: v.id,
      vecino_id: v.id,
      banco: elegir(azar, ['Banco del Puerto', 'Caja Popular', 'Banco Usura']),
      saldo,
      descripcion: jubilado ? 'Jubilación' : elegir(azar, ['Cuenta sueldo', 'Ahorros']),
    })
  }
  return cuentas
}

export function generarEventos(): Evento[] {
  return [
    { id: 1, nombre: 'Fiesta privada del concejal', barrio: 'Centro', fecha: '2026-12-12', hora: 22, organizador_id: ID.coimas },
    { id: 2, nombre: 'Cena de gala de Grupo Codicia', barrio: 'Puerto', fecha: '2026-12-12', hora: 21, organizador_id: ID.codicia },
    { id: 3, nombre: 'Peña del barrio', barrio: 'Las Moras', fecha: '2026-12-12', hora: 21, organizador_id: ID.tito },
    { id: 4, nombre: 'Feria de artesanos', barrio: 'Centro', fecha: '2026-12-13', hora: 10, organizador_id: null },
    { id: 5, nombre: 'Acto en la Municipalidad', barrio: 'Centro', fecha: '2026-12-14', hora: 19, organizador_id: ID.coimas },
    { id: 6, nombre: 'Partido de fútbol solidario', barrio: 'Barrio Norte', fecha: '2026-12-13', hora: 17, organizador_id: ID.marta },
    { id: 7, nombre: 'Almuerzo del comedor', barrio: 'Puerto', fecha: '2026-12-13', hora: 12, organizador_id: ID.marga },
    { id: 8, nombre: 'Remate de casas embargadas', barrio: 'Puerto', fecha: '2026-12-15', hora: 9, organizador_id: ID.prestado },
    { id: 9, nombre: 'Baile de jubilados', barrio: 'Las Moras', fecha: '2026-12-14', hora: 20, organizador_id: ID.rosa },
    { id: 10, nombre: 'Inauguración de la Torre Codicia', barrio: 'Zona Industrial', fecha: '2026-12-16', hora: 21, organizador_id: ID.codicia },
    { id: 11, nombre: 'Feria del puerto', barrio: 'Puerto', fecha: '2026-12-16', hora: 8, organizador_id: null },
    { id: 12, nombre: 'Recital en la costanera', barrio: 'Puerto', fecha: '2026-12-17', hora: 23, organizador_id: null },
  ]
}

export function generarCajasFuertes(): CajaFuerte[] {
  return [
    { id: 1, casa_id: CASA_PRESTADO, codigo: '7319', contenido: 'Pagarés de jubilados', valor: 2_500_000 },
    { id: 2, casa_id: CASA_PRESTADO, codigo: '4482', contenido: 'Joyas empeñadas', valor: 1_800_000 },
    { id: 3, casa_id: CASA_PRESTADO, codigo: '1150', contenido: 'Escrituras de casas', valor: 900_000 },
    { id: 4, casa_id: CASA_COIMAS, codigo: '2048', contenido: 'Sobres con coimas', valor: 3_200_000 },
    { id: 5, casa_id: 1, codigo: '9001', contenido: 'Contratos de obras', valor: 5_000_000 },
    { id: 6, casa_id: 2, codigo: '3377', contenido: 'Dólares', valor: 4_100_000 },
    { id: 7, casa_id: 6, codigo: '6512', contenido: 'Relojes de oro', valor: 1_300_000 },
    { id: 8, casa_id: 21, codigo: '0815', contenido: 'Ahorros de la familia', valor: 150_000 },
    { id: 9, casa_id: 30, codigo: null, contenido: 'Caja vieja sin usar', valor: 0 },
    { id: 10, casa_id: 37, codigo: '5560', contenido: 'Medallas del abuelo', valor: 40_000 },
    { id: 11, casa_id: 41, codigo: null, contenido: 'Ahorros de toda la vida', valor: 380_000 },
    { id: 12, casa_id: 52, codigo: '2201', contenido: 'Documentos', valor: 10_000 },
    { id: 13, casa_id: 60, codigo: '8846', contenido: 'Colección de monedas', valor: 220_000 },
    { id: 14, casa_id: 9, codigo: '1999', contenido: 'Lingotes', valor: 6_600_000 },
  ]
}

// ---------- Carga en la base ----------

function insertar(db: Database, tabla: string, filas: ReadonlyArray<object>): void {
  if (filas.length === 0) return
  const columnas = Object.keys(filas[0])
  const sql = `INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`
  const sentencia = db.prepare(sql)
  try {
    for (const fila of filas) {
      sentencia.run(columnas.map((c) => (fila as Record<string, string | number | null>)[c]))
    }
  } finally {
    sentencia.free()
  }
}

/** Llena las tablas del Acto 1 en una base que ya tiene las tablas creadas. */
export function cargarDatos(db: Database): void {
  const vecinos = generarVecinos()
  db.run('BEGIN')
  try {
    insertar(db, 'vecinos', vecinos)
    insertar(db, 'casas', generarCasas(vecinos))
    insertar(db, 'guardias', generarGuardias())
    insertar(db, 'cuentas', generarCuentas(vecinos))
    insertar(db, 'eventos', generarEventos())
    insertar(db, 'cajas_fuertes', generarCajasFuertes())
    db.run('COMMIT')
  } catch (error) {
    db.run('ROLLBACK')
    throw error
  }
}
