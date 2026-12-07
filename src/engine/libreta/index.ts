// ============================================================
//  LIBRETA SQL: el diccionario que se completa al ganar golpes.
//  La clave de cada entrada es el `concepto` del nivel.
// ============================================================

import { LIBRETA_ACTO_1 } from './acto1'
import { LIBRETA_ACTO_2 } from './acto2'
import type { EntradaLibreta } from './tipos'

export type { EntradaLibreta } from './tipos'

/** Todas las entradas, por concepto (el mismo texto que el campo concepto de cada golpe). */
export const LIBRETA: Record<string, EntradaLibreta> = { ...LIBRETA_ACTO_1, ...LIBRETA_ACTO_2 }
