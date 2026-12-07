// Compras en la tienda del celular.

import { BUZOS, GUANTES_NIVELES, MATE_BAJA_SOSPECHA, PRECIOS } from '../tienda'
import type { Buzo } from '../tienda'
import type { Partida, Resultado } from './tipos'
import { formatoPlata, precioTienda } from './partida'
import { resultado } from './interno'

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
