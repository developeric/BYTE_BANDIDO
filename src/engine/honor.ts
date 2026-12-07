// ============================================================
//  HONOR: ¿Skitch es un ladrón bueno o malo?
//  Va de -100 (villano) a +100 (Robin Hood). Sube de a poco al
//  robarle a quien le sobra y baja al robarle a quien lo necesita.
// ============================================================

export const HONOR_MIN = -100
export const HONOR_MAX = 100

export function limitarHonor(honor: number): number {
  return Math.max(HONOR_MIN, Math.min(HONOR_MAX, honor))
}

export interface TituloHonor {
  titulo: string
  descripcion: string
  /** Para elegir el ícono: aureola (bueno), cuernos (malo) o ninguno. */
  lado: 'bueno' | 'gris' | 'malo'
}

export function tituloHonor(honor: number): TituloHonor {
  if (honor >= 60) return { titulo: 'Robin Hood del Puerto', descripcion: 'El barrio entero te cuida las espaldas.', lado: 'bueno' }
  if (honor >= 20) return { titulo: 'Bandido con corazón', descripcion: 'Robás, pero a los que corresponde.', lado: 'bueno' }
  if (honor > -20) return { titulo: 'Ladrón gris', descripcion: 'Todavía no se sabe de qué lado estás.', lado: 'gris' }
  if (honor > -60) return { titulo: 'Rata de barrio', descripcion: 'Los vecinos empiezan a cerrar las persianas cuando pasás.', lado: 'malo' }
  return { titulo: 'Villano de Puerto Registro', descripcion: 'Te parecés cada vez más a Codicia.', lado: 'malo' }
}

/** Multiplicador de precios de la tienda según el honor. */
export function multiplicadorPrecio(honor: number): number {
  if (honor >= 20) return 0.5 // los vecinos te pasan datos baratos
  if (honor <= -20) return 1.5 // Doña Selecta no te hace precio
  return 1
}
