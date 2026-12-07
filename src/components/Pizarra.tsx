import { useJuego } from '../store'
import { pasoActual } from '../engine/juego'
import type { Resaltado } from '../levels'

function marcada(r: Resaltado, fila: number | 'titulo' | 'cabecera', columna: number | null): boolean {
  switch (r.tipo) {
    case 'ninguno':
      return false
    case 'tabla':
      return fila === 'titulo'
    case 'columna':
      return columna === r.columna && fila !== 'titulo'
    case 'fila':
      return fila === r.fila
    case 'celda':
      return fila === r.fila && columna === r.columna
  }
}

/** Pizarra del Golpe 0: una tabla dibujada, con lo que se explica marcado en amarillo, y la pregunta. */
export function Pizarra() {
  const partida = useJuego((s) => s.partida)
  const hayDialogo = useJuego((s) => s.dialogo.length > 0)
  const responder = useJuego((s) => s.responder)
  const paso = partida ? pasoActual(partida) : null
  if (!paso || paso.tipo !== 'pregunta') return null
  const { tabla, resaltar } = paso
  const oro = 'bg-oro text-noche'

  return (
    <div
      className="absolute bottom-3 left-1/2 w-[min(92%,560px)] -translate-x-1/2 border-[3px] border-white bg-[#16301f] p-3 font-pixel shadow-[0_0_0_3px_#0e0a1c]"
      data-prueba="pizarra"
      aria-label="Pizarra"
    >
      <p className={`mb-2 inline-block px-1 text-[length:calc(9px*var(--letra))] ${marcada(resaltar, 'titulo', null) ? oro : 'text-oro'}`}>TABLA: {tabla.nombre}</p>
      <table className="mb-3 w-full border-collapse text-[length:calc(9px*var(--letra))] sm:text-[length:calc(10px*var(--letra))]">
        <thead>
          <tr>
            {tabla.columnas.map((c, j) => (
              <th key={c} className={`border-2 border-white/60 px-2 py-1 text-left ${marcada(resaltar, 'cabecera', j) ? oro : 'text-celeste'}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabla.filas.map((f, i) => (
            <tr key={i}>
              {f.map((v, j) => (
                <td key={j} className={`border-2 border-white/60 px-2 py-1 ${marcada(resaltar, i, j) ? oro : 'text-white'}`}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mb-2 text-[length:calc(9px*var(--letra))] leading-[1.7] text-white sm:text-[length:calc(10px*var(--letra))]">{paso.pregunta}</p>
      <div className="flex flex-wrap gap-2">
        {paso.opciones.map((o, i) => (
          <button key={o} type="button" disabled={hayDialogo} onClick={() => responder(i)} className="boton-pixel !px-3 !py-2 !text-[length:calc(9px*var(--letra))]" data-prueba={`respuesta-${i}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}
