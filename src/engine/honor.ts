// ============================================================
//  HONOR: ¿Skitch es un ladrón bueno o malo?
//  Va de -100 (villano) a +100 (Robin Hood). Sube de a poco al
//  robarle a quien le sobra y baja al robarle a quien lo necesita.
// ============================================================

import type { LineaDialogo } from '../levels/tipos'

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

/** Final del Acto 1 según el honor acumulado. */
export function finalDelActo1(honor: number): LineaDialogo[] {
  const { lado } = tituloHonor(honor)
  if (lado === 'bueno') {
    return [
      { personaje: 'narrador', texto: 'El domingo, el barrio Las Moras amaneció con los faroles prendidos y los jubilados festejando en la plaza.' },
      { personaje: 'vera', texto: 'Skitch, con lo que encontraste puedo escribir la nota. Pero para hundir a Codicia necesitamos más pruebas.' },
      { personaje: 'selecta', texto: 'Estoy orgullosa de vos, nene. Ahora vamos por el pez gordo.' },
    ]
  }
  if (lado === 'malo') {
    return [
      { personaje: 'narrador', texto: 'El domingo, en Las Moras nadie salió a la vereda. Se corrió la voz de que el ladrón de la notebook le roba a cualquiera.' },
      { personaje: 'selecta', texto: 'Te estás pareciendo a Codicia, Skitch. Todavía estás a tiempo de cambiar.' },
      { personaje: 'bit', texto: '…cruu. (Bit se queda en la ventana, mirando para afuera.)' },
    ]
  }
  return [
    { personaje: 'narrador', texto: 'El domingo, el barrio no sabía si agradecerte o tenerte miedo.' },
    { personaje: 'selecta', texto: 'Tenés que decidir qué clase de ladrón querés ser, Skitch. Codicia no va a esperar.' },
  ]
}
