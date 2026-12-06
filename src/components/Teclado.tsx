import { useEffect, useState } from 'react'
import { useJuego } from '../store'
import { pasoActual } from '../engine/juego'
import { urlGrafico } from '../graficos'

const LARGO = 4

/** Teclado de la caja fuerte (pasos de tipo "codigo"). */
export function Teclado() {
  const partida = useJuego((s) => s.partida)
  const hayDialogo = useJuego((s) => s.dialogo.length > 0)
  const ingresar = useJuego((s) => s.codigo)
  const [codigo, setCodigo] = useState('')
  const paso = partida ? pasoActual(partida) : null
  const visible = paso?.tipo === 'codigo' && !hayDialogo
  const clave = `${partida?.nivel}-${partida?.paso}-${partida?.sospecha}`

  useEffect(() => setCodigo(''), [clave])
  if (!visible) return null

  const tocar = (d: string) => setCodigo((c) => (c.length < LARGO ? c + d : c))
  const enviar = () => {
    if (codigo.length === LARGO) ingresar(codigo)
  }

  return (
    <div className="absolute right-3 top-12 w-[150px] border-[3px] border-white bg-[#3a3c52] p-2 font-pixel shadow-[0_0_0_3px_#0e0a1c]" data-prueba="teclado" aria-label="Teclado de la caja fuerte">
      <div className="mb-1 flex items-center gap-2">
        <img src={urlGrafico('objetos/caja_fuerte.png')} alt="" className="pixel h-8 w-8" />
        <span className="text-[8px] leading-tight text-oro">CAJA FUERTE</span>
      </div>
      <input
        aria-label="Código de la caja"
        data-prueba="teclado-pantalla"
        value={codigo}
        inputMode="numeric"
        onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, LARGO))}
        onKeyDown={(e) => e.key === 'Enter' && enviar()}
        className="mb-2 w-full border-2 border-noche bg-noche px-2 py-1 text-center text-[14px] tracking-[0.4em] text-terminal outline-none"
        placeholder="----"
      />
      <div className="grid grid-cols-3 gap-1">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => tocar(d)} className="boton-pixel !px-0 !py-1.5 !text-[10px]">
            {d}
          </button>
        ))}
        <button type="button" onClick={() => setCodigo((c) => c.slice(0, -1))} className="boton-pixel !px-0 !py-1.5 !text-[8px]" aria-label="Borrar">
          ←
        </button>
        <button type="button" onClick={() => tocar('0')} className="boton-pixel !px-0 !py-1.5 !text-[10px]">
          0
        </button>
        <button type="button" onClick={enviar} disabled={codigo.length !== LARGO} className="boton-pixel boton-oro !px-0 !py-1.5 !text-[8px]" data-prueba="teclado-ok">
          OK
        </button>
      </div>
    </div>
  )
}
