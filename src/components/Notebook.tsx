import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useJuego } from '../store'
import { objetivoActual, pasoActual } from '../engine/juego'
import type { LineaTerminal } from '../engine/juego'
import { sonido } from '../audio'

/** Más filas que esto se cortan (el producto cartesiano del Golpe 21 da 2.000). */
const MAX_FILAS = 300

function Linea({ l }: { l: LineaTerminal }) {
  switch (l.tipo) {
    case 'entrada':
      return (
        <p className="whitespace-pre-wrap break-words text-white" data-entrada>
          <span className="text-terminal">skitch@registro:~$ </span>
          {l.texto}
        </p>
      )
    case 'texto':
      return <p className="whitespace-pre-wrap break-words text-gris">{l.texto}</p>
    case 'ok':
      return <p className="whitespace-pre-wrap break-words text-oro">✔ {l.texto}</p>
    case 'error':
      return <p className="whitespace-pre-wrap break-words text-rojo">✘ {l.texto}</p>
    case 'tabla': {
      const { columnas, filas } = l.resultado
      return (
        <div className="my-1">
          <p className="text-gris">
            {filas.length} {filas.length === 1 ? 'fila' : 'filas'}
          </p>
          {/* Sin alto máximo: la tabla entera se ve bajando con la ruedita en la terminal */}
          <div className="scroll-pixel overflow-x-auto border border-terminal/40">
            <table className="border-collapse text-[length:calc(11px*var(--letra))]">
              <thead className="sticky top-0 bg-noche2">
                <tr>
                  {columnas.map((c, i) => (
                    <th key={i} className="border-b border-terminal/40 px-2 py-0.5 text-left text-oro">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filas.slice(0, MAX_FILAS).map((f, i) => (
                  <tr key={i} className="odd:bg-white/[0.03]">
                    {f.map((v, j) => (
                      <td key={j} className="whitespace-nowrap px-2 py-0.5 text-terminal">
                        {v === null ? <em className="text-gris">NULL</em> : v instanceof Uint8Array ? '[binario]' : String(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filas.length > MAX_FILAS && (
            <p className="text-oro">
              Se muestran las primeras {MAX_FILAS} de {filas.length} filas. Usá WHERE o LIMIT para achicar el resultado.
            </p>
          )}
        </div>
      )
    }
  }
}

/** La notebook de Skitch: una terminal donde se escribe SQL y comandos. */
export function Notebook() {
  const partida = useJuego((s) => s.partida)
  const terminal = useJuego((s) => s.terminal)
  const ejecutar = useJuego((s) => s.notebook)
  const pista = useJuego((s) => s.pista)
  const developeric = useJuego((s) => s.developeric)
  const [texto, setTexto] = useState('')
  const [historial, setHistorial] = useState<string[]>([])
  const [pos, setPos] = useState(-1)
  const salidaRef = useRef<HTMLDivElement>(null)
  const entradaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    // Lleva el último comando arriba de todo de la terminal: así se ve el principio del
    // resultado (con los nombres de las columnas) y el resto se baja con la ruedita.
    // Solo mueve la terminal, no el resto de la página.
    const el = salidaRef.current
    if (!el) return
    const entradas = el.querySelectorAll<HTMLElement>('[data-entrada]')
    const ultima = entradas[entradas.length - 1]
    el.scrollTop = ultima ? ultima.offsetTop - 8 : el.scrollHeight
  }, [terminal])

  if (!partida) return null
  const paso = pasoActual(partida)

  function enviar() {
    const t = texto.trim()
    if (!t) return
    ejecutar(t)
    setHistorial((h) => [...h.filter((x) => x !== t), t].slice(-50))
    setPos(-1)
    setTexto('')
  }

  function alTeclear(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (texto.trim()) sonido.enter()
      enviar()
      return
    }
    if (e.key === 'ArrowUp' && !texto.includes('\n') && historial.length > 0) {
      e.preventDefault()
      const n = pos === -1 ? historial.length - 1 : Math.max(0, pos - 1)
      setPos(n)
      setTexto(historial[n])
      return
    }
    if (e.key === 'ArrowDown' && pos !== -1) {
      e.preventDefault()
      const n = pos + 1
      if (n >= historial.length) {
        setPos(-1)
        setTexto('')
      } else {
        setPos(n)
        setTexto(historial[n])
      }
      return
    }
    if (e.key === 'Backspace' || e.key === 'Delete') sonido.borrar()
    else if (e.key === 'Enter') sonido.tecla()
    else if (e.key.length === 1) sonido.tecla()
  }

  return (
    <section className="flex flex-col border-[3px] border-white bg-[#0b0f0c] shadow-[0_0_0_3px_#0e0a1c]" aria-label="Notebook">
      <header className="flex items-center justify-between gap-2 border-b-[3px] border-white bg-[#3a3c52] px-3 py-1.5 font-pixel text-[length:calc(9px*var(--letra))]">
        <span>REGISTRO CENTRAL · notebook de Skitch</span>
        <button
          type="button"
          onClick={pista}
          disabled={!paso || paso.tipo === 'eleccion' || paso.tipo === 'pregunta' || developeric !== null}
          title="Developeric te trae una pista en su moto"
          className="boton-pixel !px-2 !py-1 !text-[length:calc(8px*var(--letra))]"
          data-prueba="pedir-pista"
        >
          Pista
        </button>
      </header>
      <div className="border-b border-terminal/30 bg-noche2 px-3 py-2 font-pixel text-[length:calc(9px*var(--letra))] leading-[1.7] text-oro" data-prueba="objetivo">
        OBJETIVO: <span className="text-white">{objetivoActual(partida)}</span>
      </div>
      <div ref={salidaRef} className="scroll-pixel relative h-96 overflow-y-auto px-3 py-2 font-mono text-[length:calc(12px*var(--letra))] leading-relaxed" onClick={() => entradaRef.current?.focus()} data-prueba="salida">
        {terminal.map((l, i) => (
          <Linea key={i} l={l} />
        ))}
      </div>
      <div className="flex items-start gap-2 border-t border-terminal/30 px-3 py-2 font-mono text-[length:calc(12px*var(--letra))]">
        <span className="pt-1 text-terminal">$</span>
        <textarea
          ref={entradaRef}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={alTeclear}
          rows={2}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Escribí una consulta SQL o un comando"
          placeholder="SELECT * FROM ...   (Enter ejecuta · ayuda)"
          data-prueba="entrada"
          className="flex-1 resize-none bg-transparent p-1 text-white placeholder:text-gris/60 focus:outline focus:outline-1 focus:outline-terminal/50"
        />
        <button type="button" onClick={enviar} className="boton-pixel !px-3 !py-2 !text-[length:calc(9px*var(--letra))]" data-prueba="ejecutar">
          Ejecutar
        </button>
      </div>
    </section>
  )
}
