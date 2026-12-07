// ============================================================
//  SEED DEL ACTO 2: el imperio de Codicia.
//
//  Se agregan personajes nuevos (ids 61 a 68), las cuentas de
//  las empresas y las tablas empresas, movimientos, empleados,
//  contratos y agenda. Todo escrito a mano para que cada golpe
//  tenga una sola respuesta.
//
//  Cuidado con el Acto 1: ningún saldo nuevo supera los 2,5
//  millones (el ranking de ricos sigue igual) y las cuentas
//  nuevas son de personas que no aparecen en sus golpes.
// ============================================================

import type { Cuenta, Vecino } from './tipos'

export const ID2 = {
  lalo: 61,
  mamba: 62,
  gato: 63,
  sobres: 64,
  retorno: 65,
  firma: 66,
  sello: 67,
  fachada: 68,
} as const

/** Cuentas de las empresas (el id ya no es igual al del vecino). */
export const CUENTA = {
  grupoCodicia: 70,
  consultoraHumo: 71,
  logistica: 72,
  hormigones: 73,
  limpiezas: 74,
  inversionesNube: 75,
  seguridadMamba: 76,
  fundacionSonrisa: 77,
  escuelaPuerto: 78,
} as const

export const VECINOS_ACTO2: readonly Vecino[] = [
  { id: 61, nombre: 'Lalo', apellido: 'Pereyra', barrio: 'Puerto', ocupacion: 'Sereno', telefono: '555-0061', estafado: 1 },
  { id: 62, nombre: 'Ramona', apellido: 'Ruiz', barrio: 'Centro', ocupacion: 'Jefa de seguridad', telefono: '555-0062', estafado: 0 },
  { id: 63, nombre: 'Gastón', apellido: 'Cartesiano', barrio: 'Barrio Norte', ocupacion: 'Coleccionista', telefono: '555-0063', estafado: 0 },
  { id: 64, nombre: 'Lucrecia', apellido: 'Sobres', barrio: 'Centro', ocupacion: 'Concejal', telefono: '555-0064', estafado: 0 },
  { id: 65, nombre: 'Aníbal', apellido: 'Retorno', barrio: 'Centro', ocupacion: 'Concejal', telefono: '555-0065', estafado: 0 },
  { id: 66, nombre: 'Ernesto', apellido: 'Firma', barrio: 'Zona Industrial', ocupacion: 'Contador', telefono: '555-0066', estafado: 0 },
  { id: 67, nombre: 'Nélida', apellido: 'Sello', barrio: 'Puerto', ocupacion: 'Encargada', telefono: '555-0067', estafado: 0 },
  { id: 68, nombre: 'Tobías', apellido: 'Fachada', barrio: 'Zona Industrial', ocupacion: 'Gerente', telefono: '555-0068', estafado: 0 },
]

export const CUENTAS_ACTO2: readonly Cuenta[] = [
  { id: 61, vecino_id: 61, banco: 'Caja Popular', saldo: 48_350, descripcion: 'Cuenta sueldo' },
  { id: 62, vecino_id: 62, banco: 'Banco Codicia', saldo: 1_870_450, descripcion: 'Cuenta sueldo' },
  { id: 63, vecino_id: 63, banco: 'Banco Usura', saldo: 640_150, descripcion: 'Ahorros' },
  { id: 64, vecino_id: 64, banco: 'Banco Codicia', saldo: 2_130_750, descripcion: 'Gastos de representación' },
  { id: 65, vecino_id: 65, banco: 'Banco Codicia', saldo: 1_975_250, descripcion: 'Gastos de representación' },
  { id: 66, vecino_id: 66, banco: 'Banco Codicia', saldo: 905_350, descripcion: 'Honorarios' },
  { id: 67, vecino_id: 67, banco: 'Banco del Puerto', saldo: 412_650, descripcion: 'Cuenta sueldo' },
  { id: 68, vecino_id: 68, banco: 'Banco Codicia', saldo: 733_850, descripcion: 'Cuenta sueldo' },
  { id: CUENTA.grupoCodicia, vecino_id: ID2.firma, banco: 'Banco Codicia', saldo: 2_345_650, descripcion: 'Cuenta de Grupo Codicia S.A.' },
  { id: CUENTA.consultoraHumo, vecino_id: ID2.firma, banco: 'Banco Codicia', saldo: 1_118_250, descripcion: 'Cuenta de Consultora Humo' },
  { id: CUENTA.logistica, vecino_id: ID2.sello, banco: 'Banco Codicia', saldo: 1_456_350, descripcion: 'Cuenta de Logística Puerto Seguro' },
  { id: CUENTA.hormigones, vecino_id: ID2.fachada, banco: 'Banco Codicia', saldo: 987_650, descripcion: 'Cuenta de Hormigones del Sur' },
  { id: CUENTA.limpiezas, vecino_id: ID2.sello, banco: 'Banco Codicia', saldo: 333_450, descripcion: 'Cuenta de Limpiezas Brillo Total' },
  { id: CUENTA.inversionesNube, vecino_id: ID2.fachada, banco: 'Banco Codicia', saldo: 2_222_350, descripcion: 'Cuenta de Inversiones Nube' },
  { id: CUENTA.seguridadMamba, vecino_id: ID2.mamba, banco: 'Banco Codicia', saldo: 1_234_550, descripcion: 'Cuenta de Seguridad Mamba' },
  { id: CUENTA.fundacionSonrisa, vecino_id: ID2.firma, banco: 'Banco Codicia', saldo: 2_405_150, descripcion: 'Cuenta de Fundación Sonrisa' },
  { id: CUENTA.escuelaPuerto, vecino_id: 9, banco: 'Caja Popular', saldo: 186_350, descripcion: 'Cooperadora de la Escuela N° 4' },
]

export interface Empresa {
  id: number
  nombre: string
  rubro: string
  duenio_id: number
}

export const EMPRESAS: readonly Empresa[] = [
  { id: 1, nombre: 'Grupo Codicia S.A.', rubro: 'Construcción', duenio_id: 1 },
  { id: 2, nombre: 'Fundación Sonrisa', rubro: 'Beneficencia', duenio_id: ID2.firma },
  { id: 3, nombre: 'Logística Puerto Seguro', rubro: 'Transporte', duenio_id: ID2.sello },
  { id: 4, nombre: 'Hormigones del Sur', rubro: 'Construcción', duenio_id: ID2.fachada },
  { id: 5, nombre: 'Consultora Humo', rubro: 'Consultoría', duenio_id: ID2.firma },
  { id: 6, nombre: 'Limpiezas Brillo Total', rubro: 'Servicios', duenio_id: ID2.sello },
  { id: 7, nombre: 'Inversiones Nube', rubro: 'Finanzas', duenio_id: ID2.fachada },
  { id: 8, nombre: 'Seguridad Mamba', rubro: 'Seguridad', duenio_id: ID2.mamba },
  { id: 9, nombre: 'Comedor Los Gurises', rubro: 'Comedor', duenio_id: 11 },
  { id: 10, nombre: 'Kiosco de Tito', rubro: 'Comercio', duenio_id: 6 },
]

export interface Empleado {
  id: number
  nombre: string
  apellido: string
  empresa_id: number
  jefe_id: number | null
}

// Codicia (id 1) es el jefe de todos sus testaferros. Las empresas 5, 6 y 7 no tienen
// ni un empleado: son empresas fantasma.
export const EMPLEADOS: readonly Empleado[] = [
  { id: 1, nombre: 'Clemente', apellido: 'Codicia', empresa_id: 1, jefe_id: null },
  { id: 2, nombre: 'Bruno', apellido: 'Codicia', empresa_id: 1, jefe_id: 1 },
  { id: 3, nombre: 'Ernesto', apellido: 'Firma', empresa_id: 2, jefe_id: 1 },
  { id: 4, nombre: 'Nélida', apellido: 'Sello', empresa_id: 3, jefe_id: 1 },
  { id: 5, nombre: 'Tobías', apellido: 'Fachada', empresa_id: 4, jefe_id: 1 },
  { id: 6, nombre: 'Ramona', apellido: 'Ruiz', empresa_id: 8, jefe_id: 1 },
  { id: 7, nombre: 'Lalo', apellido: 'Pereyra', empresa_id: 3, jefe_id: 4 },
  { id: 8, nombre: 'Sergio', apellido: 'Grúa', empresa_id: 3, jefe_id: 4 },
  { id: 9, nombre: 'Paula', apellido: 'Planilla', empresa_id: 1, jefe_id: 2 },
  { id: 10, nombre: 'Raúl', apellido: 'Cemento', empresa_id: 4, jefe_id: 5 },
  { id: 11, nombre: 'Julia', apellido: 'Balde', empresa_id: 4, jefe_id: 5 },
  { id: 12, nombre: 'Martín', apellido: 'Candado', empresa_id: 8, jefe_id: 6 },
  { id: 13, nombre: 'Claudia', apellido: 'Cerrojo', empresa_id: 8, jefe_id: 6 },
  { id: 14, nombre: 'Diego', apellido: 'Sirena', empresa_id: 8, jefe_id: 6 },
  { id: 15, nombre: 'Elena', apellido: 'Recibo', empresa_id: 2, jefe_id: 3 },
  { id: 16, nombre: 'Marga', apellido: 'Díaz', empresa_id: 9, jefe_id: null },
  { id: 17, nombre: 'Norma', apellido: 'Olla', empresa_id: 9, jefe_id: 16 },
  { id: 18, nombre: 'Tito', apellido: 'Gómez', empresa_id: 10, jefe_id: null },
]

export interface Contrato {
  id: number
  empresa_id: number
  obra: string
  monto: number
  fecha: string
  estado: string
}

export const CONTRATOS: readonly Contrato[] = [
  { id: 1, empresa_id: 1, obra: 'Torre Codicia', monto: 9_500_000, fecha: '2026-03-10', estado: 'Terminada' },
  { id: 2, empresa_id: 4, obra: 'Repavimentación de la Costanera', monto: 4_200_000, fecha: '2026-05-02', estado: 'Sin empezar' },
  { id: 3, empresa_id: 5, obra: 'Estudio de impacto del puerto', monto: 1_800_000, fecha: '2026-06-15', estado: 'Cobrada' },
  { id: 4, empresa_id: 6, obra: 'Limpieza de plazas', monto: 950_000, fecha: '2026-07-01', estado: 'Cobrada' },
  { id: 5, empresa_id: 7, obra: 'Asesoría financiera municipal', monto: 2_600_000, fecha: '2026-08-20', estado: 'Cobrada' },
  { id: 6, empresa_id: 3, obra: 'Traslado de containers', monto: 700_000, fecha: '2026-09-05', estado: 'Terminada' },
  { id: 7, empresa_id: 5, obra: 'Plan de modernización', monto: 1_300_000, fecha: '2026-10-11', estado: 'Cobrada' },
  { id: 8, empresa_id: 1, obra: 'Hospital del Puerto', monto: 7_800_000, fecha: '2026-11-03', estado: 'Sin empezar' },
  { id: 9, empresa_id: 8, obra: 'Vigilancia de edificios públicos', monto: 1_100_000, fecha: '2026-11-18', estado: 'En curso' },
  { id: 10, empresa_id: 7, obra: 'Fondo de inversión portuaria', monto: 3_100_000, fecha: '2026-12-01', estado: 'Cobrada' },
  { id: 11, empresa_id: 6, obra: 'Limpieza del muelle', monto: 640_000, fecha: '2026-12-03', estado: 'Cobrada' },
]

export interface Movimiento {
  id: number
  cuenta_origen: number
  cuenta_destino: number
  monto: number
  fecha: string
  concepto: string
}

const C = CUENTA
// Montos todos distintos: así ninguna suma ni orden queda en empate.
export const MOVIMIENTOS: readonly Movimiento[] = [
  // "Donaciones" a la Fundación Sonrisa: le sacan plata a los jubilados y a los vecinos
  { id: 1, cuenta_origen: 5, cuenta_destino: C.fundacionSonrisa, monto: 45_000, fecha: '2026-11-02', concepto: 'Donación' },
  { id: 2, cuenta_origen: 8, cuenta_destino: C.fundacionSonrisa, monto: 30_000, fecha: '2026-11-03', concepto: 'Donación' },
  { id: 3, cuenta_origen: 6, cuenta_destino: C.fundacionSonrisa, monto: 55_000, fecha: '2026-11-05', concepto: 'Donación' },
  { id: 4, cuenta_origen: 4, cuenta_destino: C.fundacionSonrisa, monto: 12_000, fecha: '2026-11-06', concepto: 'Donación' },
  { id: 5, cuenta_origen: 61, cuenta_destino: C.fundacionSonrisa, monto: 18_000, fecha: '2026-11-08', concepto: 'Donación' },
  { id: 6, cuenta_origen: 1, cuenta_destino: C.fundacionSonrisa, monto: 1_250_000, fecha: '2026-11-10', concepto: 'Donación' },
  { id: 7, cuenta_origen: 10, cuenta_destino: C.fundacionSonrisa, monto: 600_000, fecha: '2026-11-12', concepto: 'Donación' },
  { id: 8, cuenta_origen: 9, cuenta_destino: C.fundacionSonrisa, monto: 25_000, fecha: '2026-11-14', concepto: 'Donación' },
  // La fundación "devuelve" todo a Grupo Codicia
  { id: 9, cuenta_origen: C.fundacionSonrisa, cuenta_destino: C.grupoCodicia, monto: 1_900_000, fecha: '2026-11-20', concepto: 'Aporte institucional' },
  // Grupo Codicia y sus empresas les pagan a los concejales
  { id: 10, cuenta_origen: C.grupoCodicia, cuenta_destino: 10, monto: 800_000, fecha: '2026-11-21', concepto: 'Asesoría' },
  { id: 11, cuenta_origen: C.consultoraHumo, cuenta_destino: 64, monto: 520_000, fecha: '2026-11-22', concepto: 'Honorarios' },
  { id: 12, cuenta_origen: C.inversionesNube, cuenta_destino: 65, monto: 470_000, fecha: '2026-11-25', concepto: 'Honorarios' },
  { id: 13, cuenta_origen: C.grupoCodicia, cuenta_destino: 64, monto: 310_000, fecha: '2026-12-02', concepto: 'Asesoría' },
  { id: 14, cuenta_origen: C.limpiezas, cuenta_destino: 10, monto: 150_000, fecha: '2026-12-04', concepto: 'Regalo de fin de año' },
  // La carnada de Mamba (Golpe 22): parece una entrega de plata, es una trampa
  { id: 15, cuenta_origen: C.grupoCodicia, cuenta_destino: 65, monto: 990_000, fecha: '2026-12-14', concepto: 'Entrega en efectivo: Muelle 4, 23 h' },
  // Movimientos comunes de la ciudad
  { id: 16, cuenta_origen: 20, cuenta_destino: 31, monto: 12_500, fecha: '2026-11-15', concepto: 'Alquiler' },
  { id: 17, cuenta_origen: 33, cuenta_destino: 11, monto: 8_000, fecha: '2026-11-16', concepto: 'Colaboración comedor' },
  { id: 18, cuenta_origen: 42, cuenta_destino: 6, monto: 3_500, fecha: '2026-11-18', concepto: 'Compra en el kiosco' },
  { id: 19, cuenta_origen: C.logistica, cuenta_destino: 61, monto: 41_000, fecha: '2026-11-30', concepto: 'Sueldo' },
  { id: 20, cuenta_origen: C.seguridadMamba, cuenta_destino: 62, monto: 380_000, fecha: '2026-11-30', concepto: 'Sueldo' },
  { id: 21, cuenta_origen: 27, cuenta_destino: 50, monto: 22_000, fecha: '2026-12-01', concepto: 'Préstamo' },
  { id: 22, cuenta_origen: C.hormigones, cuenta_destino: C.grupoCodicia, monto: 640_000, fecha: '2026-12-05', concepto: 'Reintegro' },
  { id: 23, cuenta_origen: C.escuelaPuerto, cuenta_destino: 48, monto: 15_000, fecha: '2026-12-06', concepto: 'Útiles escolares' },
  // El pago al traidor (Golpe 27)
  { id: 24, cuenta_origen: C.grupoCodicia, cuenta_destino: 63, monto: 1_500_000, fecha: '2026-12-17', concepto: 'Datos de la guarida' },
]

export interface Agenda {
  id: number
  vecino_id: number
  fecha: string
  hora: number
  actividad: string
  lugar: string
}

// La agenda privada de Codicia (vecino 1) y de algunos de los suyos.
export const AGENDA: readonly Agenda[] = [
  { id: 1, vecino_id: 1, fecha: '2026-12-15', hora: 9, actividad: 'Reunión con el intendente', lugar: 'Municipalidad' },
  { id: 2, vecino_id: 1, fecha: '2026-12-15', hora: 22, actividad: 'Cena con concejales', lugar: 'Torre Codicia' },
  { id: 3, vecino_id: 1, fecha: '2026-12-17', hora: 11, actividad: 'Firma con Hormigones del Sur', lugar: 'Torre Codicia' },
  { id: 4, vecino_id: 1, fecha: '2026-12-18', hora: 7, actividad: 'Viaje a Puerto Consulta', lugar: 'Aeropuerto' },
  { id: 5, vecino_id: 1, fecha: '2026-12-21', hora: 20, actividad: 'Vuelta de Puerto Consulta', lugar: 'Aeropuerto' },
  { id: 6, vecino_id: 1, fecha: '2026-12-22', hora: 10, actividad: 'Reunión de directorio', lugar: 'Torre Codicia' },
  { id: 7, vecino_id: 62, fecha: '2026-12-14', hora: 23, actividad: 'Operativo Muelle 4', lugar: 'Puerto' },
  { id: 8, vecino_id: 62, fecha: '2026-12-18', hora: 6, actividad: 'Acompañar al jefe al aeropuerto', lugar: 'Aeropuerto' },
  { id: 9, vecino_id: 63, fecha: '2026-12-17', hora: 22, actividad: 'Cobrar', lugar: 'Torre Codicia' },
  { id: 10, vecino_id: 10, fecha: '2026-12-15', hora: 22, actividad: 'Cena con Codicia', lugar: 'Torre Codicia' },
  { id: 11, vecino_id: 64, fecha: '2026-12-15', hora: 22, actividad: 'Cena con Codicia', lugar: 'Torre Codicia' },
  { id: 12, vecino_id: 12, fecha: '2026-12-19', hora: 15, actividad: 'Partido de golf', lugar: 'Club Náutico' },
]
