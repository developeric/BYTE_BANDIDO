// Medidas del celular, lista de apps y el título de cada app.

import type { ReactNode } from 'react'
import type { AppCelular } from '../../store'

export const ESCALA = 3
// Pantalla dentro de ui/celular_marco.png: x=8, y=20, 80x129 píxeles.
export const PANTALLA = { x: 8 * ESCALA, y: 20 * ESCALA, w: 80 * ESCALA, h: 129 * ESCALA }

export const APPS: { id: AppCelular; nombre: string; icono: string }[] = [
  { id: 'objetivos', nombre: 'Objetivos', icono: 'app_objetivos' },
  { id: 'mensajes', nombre: 'Mensajes', icono: 'app_mensajes' },
  { id: 'banco', nombre: 'Banco', icono: 'app_banco' },
  { id: 'tienda', nombre: 'Tienda', icono: 'tienda' },
  { id: 'libreta', nombre: 'Libreta', icono: 'libreta' },
  { id: 'notas', nombre: 'Notas', icono: 'app_notas' },
  { id: 'calculadora', nombre: 'Calcu', icono: 'app_calculadora' },
  { id: 'ajustes', nombre: 'Ajustes', icono: 'app_ajustes' },
]

export function Titulo({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 border-b-2 border-white/30 pb-1 text-[9px] text-oro">{children}</h3>
}
