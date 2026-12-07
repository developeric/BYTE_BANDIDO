// App Ajustes: sonido y código de la partida.

import { useState } from 'react'
import { useJuego } from '../../store'
import { exportarCodigo } from '../../engine/guardado'
import { Titulo } from './comun'

export function Ajustes() {
  const partida = useJuego((s) => s.partida)
  const cambiarTono = useJuego((s) => s.cambiarTono)
  const alternarSonido = useJuego((s) => s.alternarSonido)
  const sonidoActivo = useJuego((s) => s.ajustes.sonido)
  const irA = useJuego((s) => s.irA)
  const [codigo, setCodigo] = useState<string | null>(null)
  if (!partida) return null
  return (
    <div>
      <Titulo>AJUSTES</Titulo>
      <p className="mb-1">Tono de piel de Skitch</p>
      <div className="mb-3 flex gap-2">
        {(['claro', 'oscuro'] as const).map((t) => (
          <button key={t} type="button" onClick={() => cambiarTono(t)} disabled={partida.tono === t} className="boton-pixel !px-2 !py-1 !text-[7px]">
            {t === 'claro' ? 'Claro' : 'Oscuro'}
          </button>
        ))}
      </div>
      <p className="mb-1">Sonido</p>
      <button type="button" onClick={alternarSonido} className="boton-pixel mb-3 !px-2 !py-1 !text-[7px]" data-prueba="sonido">
        {sonidoActivo ? 'Encendido' : 'Apagado'}
      </button>
      <p className="mb-1">Partida</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => irA('mapa')} className="boton-pixel !px-2 !py-1 !text-[7px]">
          Mapa
        </button>
        <button type="button" onClick={() => irA('titulo')} className="boton-pixel !px-2 !py-1 !text-[7px]">
          Menú principal
        </button>
      </div>
      <p className="mb-1 leading-[1.6] text-gris">La partida se guarda sola en este navegador.</p>
      <button type="button" onClick={() => setCodigo(exportarCodigo(partida))} className="boton-pixel !px-2 !py-1 !text-[7px]">
        Código para otra compu
      </button>
      {codigo && <textarea readOnly value={codigo} rows={4} className="mt-2 w-full break-all bg-noche p-1 font-mono text-[8px] text-terminal" onFocus={(e) => e.target.select()} aria-label="Código de la partida" />}
    </div>
  )
}
