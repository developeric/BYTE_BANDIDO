// ============================================================
//  TIENDA de Doña Selecta y BUZOS de Skitch
// ============================================================

export type Buzo = 'violeta' | 'rojo' | 'verde' | 'negro' | 'dorado' | 'calavera'

export interface BuzoInfo {
  id: Buzo
  nombre: string
  precio: number
  /** [color principal, sombra] en RGB. */
  colores: [[number, number, number], [number, number, number]]
  /** Si existe, requiere este honor mínimo (positivo) o máximo (negativo). */
  requisito?: { tipo: 'min' | 'max'; honor: number; texto: string }
}

export const BUZOS: BuzoInfo[] = [
  { id: 'violeta', nombre: 'Buzo violeta (de siempre)', precio: 0, colores: [[82, 58, 140], [50, 34, 92]] },
  { id: 'rojo', nombre: 'Buzo rojo', precio: 20_000, colores: [[176, 48, 56], [112, 26, 40]] },
  { id: 'verde', nombre: 'Buzo verde', precio: 20_000, colores: [[50, 130, 70], [28, 80, 44]] },
  { id: 'negro', nombre: 'Buzo negro sigiloso', precio: 40_000, colores: [[48, 46, 64], [28, 26, 40]] },
  {
    id: 'dorado',
    nombre: 'Buzo dorado de Robin Hood',
    precio: 80_000,
    colores: [[214, 168, 48], [150, 104, 24]],
    requisito: { tipo: 'min', honor: 40, texto: 'Necesitás 40 de honor o más.' },
  },
  {
    id: 'calavera',
    nombre: 'Buzo calavera de villano',
    precio: 60_000,
    colores: [[20, 20, 24], [60, 10, 20]],
    requisito: { tipo: 'max', honor: -40, texto: 'Solo para quien tenga -40 de honor o menos.' },
  },
]

/** Color base del buzo en los sprites (violeta). */
export const BUZO_BASE: [[number, number, number], [number, number, number]] = [
  [82, 58, 140],
  [50, 34, 92],
]

export const PRECIOS = {
  pistas: [5_000, 12_000, 25_000] as const,
  mate: 10_000,
  guantes: 30_000,
}

export const MATE_BAJA_SOSPECHA = 25
export const GUANTES_NIVELES = 3
