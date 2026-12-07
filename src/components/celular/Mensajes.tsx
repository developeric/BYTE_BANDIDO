// App Mensajes: lo que te escriben los personajes.

import { useEffect, useRef } from 'react'
import { useJuego } from '../../store'
import { NOMBRES, retratoDe, urlRetrato } from '../../graficos'
import { Titulo } from './comun'

export function Mensajes() {
  const mensajes = useJuego((s) => s.mensajes)
  const tono = useJuego((s) => s.partida?.tono ?? 'claro')
  const fin = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Baja el scroll de la pantalla del celular (sin mover la página).
    const pantalla = fin.current?.closest('.scroll-pixel')
    if (pantalla) pantalla.scrollTop = pantalla.scrollHeight
  }, [mensajes])
  return (
    <div>
      <Titulo>MENSAJES</Titulo>
      {mensajes.length === 0 && <p className="text-gris">Sin mensajes.</p>}
      {mensajes.map((m, i) => {
        const r = retratoDe(m.personaje, tono)
        return (
          <div key={i} className="mb-2 flex gap-1.5">
            {r ? <img src={urlRetrato(r)} alt="" className="pixel h-6 w-6 shrink-0" /> : <span className="w-6 shrink-0" />}
            <p className="leading-[1.6]">
              {m.personaje !== 'narrador' && <span className="text-oro">{NOMBRES[m.personaje]}: </span>}
              <span className={m.personaje === 'narrador' ? 'text-celeste' : ''}>{m.texto}</span>
            </p>
          </div>
        )
      })}
      <div ref={fin} />
    </div>
  )
}
