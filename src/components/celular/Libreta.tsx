// App Libreta: el diccionario SQL.

import { useState } from 'react'
import { useJuego } from '../../store'
import { LIBRETA } from '../../engine/libreta'
import { niveles } from '../../levels'
import { Titulo } from './comun'

export function Libreta() {
  const partida = useJuego((s) => s.partida)
  const [abierta, setAbierta] = useState<string | null>(null)
  if (!partida) return null
  const conceptos = niveles.filter((n) => partida.completados.includes(n.id)).map((n) => n.concepto)
  return (
    <div>
      <Titulo>LIBRETA SQL</Titulo>
      <p className="mb-2 text-gris">
        {conceptos.length} de {niveles.length} páginas
      </p>
      {conceptos.length === 0 && <p className="leading-[1.6] text-gris">Ganá golpes para llenar la libreta.</p>}
      {conceptos.map((c) => {
        const e = LIBRETA[c]
        return (
          <div key={c} className="mb-2 border-2 border-white/40">
            <button type="button" className="w-full p-1.5 text-left text-white hover:text-oro" onClick={() => setAbierta(abierta === c ? null : c)}>
              {abierta === c ? '▼' : '▶'} {e.titulo}
            </button>
            {abierta === c && (
              <div className="space-y-1.5 px-1.5 pb-2 leading-[1.6]">
                <p>{e.queHace}</p>
                <p className="text-celeste">Como: {e.analogia}</p>
                <p className="break-words font-mono text-[10px] text-terminal">{e.ejemplo}</p>
                <p className="text-rojo">Ojo: {e.errorComun}</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
