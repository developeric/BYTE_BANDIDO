// Cosas que comparten varios golpes del Acto 2.

import type { Condicion, LineaDialogo } from '../tipos'

// ---------------- Decisiones que marcan el resto del acto ----------------

/** Golpe 19: qué hiciste con el Gato Cartesiano. */
export const GATO_VIGILADO: Condicion = { eligio: { nivel: 19, opcion: 'vigilar' } }
/** Golpe 20: qué pasó con Lalo, el sereno. */
export const LALO_LIBRE: Condicion = { eligio: { nivel: 20, opcion: 'explicar' } }
export const LALO_SOBORNADO: Condicion = { eligio: { nivel: 20, opcion: 'sobornar' } }
export const LALO_MUERTO: Condicion = { eligio: { nivel: 20, opcion: 'silenciar' } }
export const LALO_VIVO: Condicion = { no: LALO_MUERTO }
/** Bit se va de la banda si Skitch mató a Lalo. */
export const BIT_EN_LA_BANDA: Condicion = LALO_VIVO
/** Golpe 23: cómo salió Skitch de la comisaría. */
export const SELECTA_DELATADA: Condicion = { eligio: { nivel: 23, opcion: 'delatar' } }
export const SELECTA_CONFIA: Condicion = { no: SELECTA_DELATADA }
export const INDICE_ALIADO: Condicion = { eligio: { nivel: 23, opcion: 'lista' } }
/** Golpe 24: qué hizo con las pruebas. */
export const PRUEBAS_A_VERA: Condicion = { eligio: { nivel: 24, opcion: 'vera' } }
export const PRUEBAS_VENDIDAS: Condicion = { eligio: { nivel: 24, opcion: 'vender' } }
/** Golpe 27: el destino del Gato. */
export const GATO_MUERTO: Condicion = { eligio: { nivel: 27, opcion: 'empujar' } }
/** ¿Skitch mató a alguien en este acto? */
export const MANOS_SUCIAS: Condicion = { alguna: [LALO_MUERTO, GATO_MUERTO] }

export const bit = (texto: string): LineaDialogo => ({ personaje: 'bit', texto, si: BIT_EN_LA_BANDA })
export const selecta = (texto: string): LineaDialogo => ({ personaje: 'selecta', texto, si: SELECTA_CONFIA })
