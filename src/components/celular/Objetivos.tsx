// App Objetivos: las opciones de cada decisión.

import { useJuego } from '../../store'
import { motivoBloqueo, pasoActual } from '../../engine/juego'
import { retratoDe, urlRetrato } from '../../graficos'
import { Titulo } from './comun'

export function Objetivos() {
  const partida = useJuego((s) => s.partida)
  const hayDialogo = useJuego((s) => s.dialogo.length > 0)
  const elegir = useJuego((s) => s.elegir)
  if (!partida) return null
  const paso = pasoActual(partida)
  if (!paso || paso.tipo !== 'eleccion') {
    return (
      <div>
        <Titulo>OBJETIVOS</Titulo>
        <p className="leading-[1.7] text-gris">No hay nada para elegir ahora. Seguí con la notebook.</p>
      </div>
    )
  }
  return (
    <div>
      <Titulo>OBJETIVOS</Titulo>
      <p className="mb-3 leading-[1.7]">{paso.pregunta}</p>
      {paso.opciones.map((o) => {
        const honor = o.honor ?? o.efecto?.honor ?? 0
        const bloqueo = motivoBloqueo(o, partida)
        const etiqueta = o.etiqueta === 'sobra' ? ['LE SOBRA', 'bg-oro text-noche'] : o.etiqueta === 'necesita' ? ['LO NECESITA', 'bg-rojo'] : ['DECISIÓN', 'bg-celeste text-noche']
        return (
          <div key={o.id} className={`mb-3 border-2 p-2 ${bloqueo ? 'border-white/20 opacity-60' : 'border-white/60'}`} data-prueba={`opcion-${o.id}`}>
            <div className="mb-1 flex items-center gap-2">
              <img src={o.retrato === 'codicia' ? urlRetrato('codicia') : urlRetrato(retratoDe(o.retrato, partida.tono) ?? 'vecino')} alt="" className="pixel h-8 w-8" />
              <div>
                <p className="text-[8px] text-white">{o.nombre}</p>
                <span className={`mt-1 inline-block px-1 py-0.5 text-[6px] ${etiqueta[1]}`}>{etiqueta[0]}</span>
              </div>
            </div>
            <p className="mb-2 leading-[1.6] text-gris">{o.descripcion}</p>
            {bloqueo ? (
              <p className="leading-[1.6] text-rojo">BLOQUEADO: {bloqueo}</p>
            ) : (
              <div className="flex items-center justify-between">
                <span className={honor > 0 ? 'text-oro' : honor < 0 ? 'text-rojo' : 'text-gris'}>Honor {honor > 0 ? '▲' : honor < 0 ? '▼' : '='}</span>
                <button type="button" disabled={hayDialogo} onClick={() => elegir(o.id)} className="boton-pixel !px-2 !py-1 !text-[7px]" data-prueba={`elegir-${o.id}`}>
                  Elegir
                </button>
              </div>
            )}
          </div>
        )
      })}
      {hayDialogo && <p className="text-gris">(Terminá de leer el diálogo para elegir.)</p>}
    </div>
  )
}
