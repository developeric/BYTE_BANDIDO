// App Notas: el jugador anota lo que quiera (cuentas, códigos, fechas…). Se guarda con la partida.

import { useState } from 'react'
import { useJuego } from '../../store'
import { MAX_LARGO_NOTA, notasDe } from '../../engine/juego'
import { Titulo } from './comun'

export function Notas() {
  const partida = useJuego((s) => s.partida)
  const sugerida = useJuego((s) => s.notaSugerida)
  const guardar = useJuego((s) => s.guardarNota)
  const borrar = useJuego((s) => s.borrarNota)
  const [texto, setTexto] = useState('')
  if (!partida) return null
  const notas = [...notasDe(partida)].reverse()

  return (
    <div>
      <Titulo>NOTAS</Titulo>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value.slice(0, MAX_LARGO_NOTA))}
        onKeyDown={(e) => e.stopPropagation()}
        rows={3}
        placeholder="Escribí lo que quieras…"
        className="w-full resize-none border-2 border-white/40 bg-noche p-1.5 font-mono text-[10px] leading-snug text-white placeholder:text-gris focus:border-oro focus:outline-none"
        aria-label="Nueva nota"
        data-prueba="nota-texto"
      />
      <div className="mb-3 mt-1 flex items-center justify-between gap-2">
        <span className="text-[6px] text-gris">
          {texto.length}/{MAX_LARGO_NOTA}
        </span>
        <button
          type="button"
          className="boton-pixel !px-2 !py-1 !text-[7px]"
          disabled={!texto.trim()}
          onClick={() => {
            guardar(texto)
            setTexto('')
          }}
          data-prueba="nota-guardar"
        >
          Guardar
        </button>
      </div>
      {sugerida && !notas.some((n) => n.texto === sugerida) && (
        <button type="button" onClick={() => setTexto(sugerida)} className="mb-3 w-full border-2 border-dashed border-oro/70 p-1.5 text-left leading-[1.6] text-oro hover:bg-oro/10" data-prueba="nota-usar-sugerida">
          Usar el dato importante: “{sugerida}”
        </button>
      )}
      {notas.length === 0 ? (
        <p className="leading-[1.7] text-gris">Todavía no anotaste nada. Cuando descubras algo importante, el celular te va a avisar.</p>
      ) : (
        <ul className="flex flex-col gap-2" data-prueba="notas-lista">
          {notas.map((n) => (
            <li key={n.id} className="border-2 border-white/30 bg-[#fff8d8] p-1.5 text-[#14102a]">
              <div className="mb-1 flex items-center justify-between text-[6px] text-[#5a5470]">
                <span>{n.golpe === 0 ? 'GOLPE 0' : `GOLPE ${n.golpe}`}</span>
                <button type="button" onClick={() => borrar(n.id)} className="px-1 text-[8px] text-rojo hover:underline" aria-label={`Borrar la nota: ${n.texto}`} data-prueba={`nota-borrar-${n.id}`}>
                  ✕
                </button>
              </div>
              <p className="whitespace-pre-wrap break-words font-mono text-[10px] leading-snug">{n.texto}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Aviso arriba del celular: "descubriste algo importante, ¿lo guardás?". */
export function SugerenciaNota() {
  const sugerida = useJuego((s) => s.notaSugerida)
  const guardar = useJuego((s) => s.guardarNota)
  const descartar = useJuego((s) => s.descartarNota)
  if (!sugerida) return null
  return (
    <div className="border-b-2 border-oro bg-[#2a2140] px-2 py-1.5" role="status" data-prueba="nota-sugerida">
      <p className="mb-1 text-[7px] text-oro">DATO IMPORTANTE</p>
      <p className="mb-1.5 line-clamp-3 font-mono text-[9px] leading-snug text-white">{sugerida}</p>
      <div className="flex gap-1.5">
        <button type="button" className="boton-pixel boton-oro !px-2 !py-1 !text-[7px]" onClick={() => guardar(sugerida)} data-prueba="nota-sugerida-guardar">
          Guardar en Notas
        </button>
        <button type="button" className="boton-pixel !px-2 !py-1 !text-[7px]" onClick={descartar} data-prueba="nota-sugerida-no">
          Ahora no
        </button>
      </div>
    </div>
  )
}
