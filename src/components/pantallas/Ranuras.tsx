// Las 3 ranuras de guardado (continuar, borrar, importar).

import { useState } from 'react'
import { useJuego } from '../../store'
import { niveles } from '../../levels'
import { formatoPlata } from '../../engine/juego'
import type { Partida } from '../../engine/juego'
import { tituloHonor } from '../../engine/honor'
import { borrar, cargar, importarCodigo, RANURAS } from '../../engine/guardado'
import type { Ranura } from '../../engine/guardado'
import { Fondo } from './Fondo'

export function Ranuras() {
  const irA = useJuego((s) => s.irA)
  const continuar = useJuego((s) => s.continuarPartida)
  const [, refrescar] = useState(0)
  const [importando, setImportando] = useState<Ranura | null>(null)
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')

  const leer = (r: Ranura): Partida | null => {
    try {
      return cargar(window.localStorage, r)
    } catch {
      return null
    }
  }

  return (
    <Fondo archivo="fondos/barrio_las_moras.png">
      <h1 className="text-[16px] text-oro">ELEGÍ UNA PARTIDA</h1>
      <div className="flex w-full max-w-3xl flex-col gap-4">
        {RANURAS.map((r) => {
          const p = leer(r)
          return (
            <div key={r} className="flex flex-wrap items-center gap-4 border-[3px] border-white bg-panel/95 p-4 text-[10px] leading-[1.8]" data-prueba={`ranura-${r}`}>
              <span className="text-oro">RANURA {r}</span>
              {p ? (
                <span className="flex-1">
                  {p.completados.length}/{niveles.length} golpes · {formatoPlata(p.botin)} · {tituloHonor(p.honor).titulo}
                </span>
              ) : (
                <span className="flex-1 text-gris">Vacía</span>
              )}
              {p ? (
                <>
                  <button type="button" className="boton-pixel boton-oro" onClick={() => continuar(r, p)} data-prueba={`continuar-${r}`}>
                    Continuar
                  </button>
                  <button
                    type="button"
                    className="boton-pixel"
                    onClick={() => {
                      if (window.confirm(`¿Borrar la partida de la ranura ${r}?`)) {
                        borrar(window.localStorage, r)
                        refrescar((n) => n + 1)
                      }
                    }}
                  >
                    Borrar
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="boton-pixel boton-oro"
                    onClick={() => {
                      useJuego.setState({ ranura: r })
                      irA('creador')
                    }}
                    data-prueba={`nueva-${r}`}
                  >
                    Nueva partida
                  </button>
                  <button type="button" className="boton-pixel" onClick={() => setImportando(r)}>
                    Pegar código
                  </button>
                </>
              )}
            </div>
          )
        })}
      </div>
      {importando && (
        <div className="w-full max-w-3xl border-[3px] border-white bg-panel p-4 text-[9px]">
          <p className="mb-2">Pegá el código de tu partida (Ajustes del celular → Código para otra compu):</p>
          <textarea value={codigo} onChange={(e) => setCodigo(e.target.value)} rows={3} className="mb-2 w-full bg-noche p-2 font-mono text-[10px] text-terminal" aria-label="Código de partida" />
          {error && <p className="mb-2 text-rojo">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              className="boton-pixel boton-oro"
              onClick={() => {
                const p = importarCodigo(codigo)
                if (!p) {
                  setError('Ese código no es válido.')
                  return
                }
                continuar(importando, p)
              }}
            >
              Cargar
            </button>
            <button type="button" className="boton-pixel" onClick={() => setImportando(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      <button type="button" className="boton-pixel" onClick={() => irA('titulo')}>
        Volver
      </button>
    </Fondo>
  )
}
