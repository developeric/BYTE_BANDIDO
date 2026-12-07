// App Tienda: mate, guantes y buzos.

import { useJuego } from '../../store'
import { formatoPlata, precioTienda } from '../../engine/juego'
import { BUZOS, MATE_BAJA_SOSPECHA, PRECIOS, GUANTES_NIVELES } from '../../engine/tienda'
import { Titulo } from './comun'

export function Tienda() {
  const partida = useJuego((s) => s.partida)
  const comprar = useJuego((s) => s.comprar)
  const buzo = useJuego((s) => s.buzo)
  if (!partida) return null
  const nota = partida.honor >= 20 ? 'Los vecinos te ayudan: todo a mitad de precio.' : partida.honor <= -20 ? 'Doña Selecta no te hace precio: todo 50% más caro.' : 'Precios normales.'
  return (
    <div>
      <Titulo>COCINA DE DOÑA SELECTA</Titulo>
      <p className="mb-1">Tenés {formatoPlata(partida.botin)}</p>
      <p className="mb-3 leading-[1.6] text-gris">{nota}</p>
      {(
        [
          ['mate', 'Mate cocido', `Baja la sospecha ${MATE_BAJA_SOSPECHA}.`],
          ['guantes', 'Guantes silenciosos', `${GUANTES_NIVELES} golpes: el 1er error de cada paso no suma sospecha.`],
        ] as const
      ).map(([id, nombre, desc]) => (
        <div key={id} className="mb-2 border-2 border-white/40 p-2">
          <p className="text-white">{nombre}</p>
          <p className="my-1 leading-[1.6] text-gris">{desc}</p>
          <button type="button" className="boton-pixel !px-2 !py-1 !text-[7px]" onClick={() => comprar(id)} data-prueba={`comprar-${id}`}>
            {formatoPlata(precioTienda(partida, PRECIOS[id]))}
          </button>
        </div>
      ))}
      <Titulo>BUZOS</Titulo>
      {BUZOS.map((b) => {
        const tiene = partida.buzosComprados.includes(b.id)
        const puesto = partida.buzo === b.id
        return (
          <div key={b.id} className="mb-2 flex items-center gap-2">
            <span className="h-4 w-4 shrink-0 border-2 border-white" style={{ background: `rgb(${b.colores[0].join(',')})` }} />
            <span className="flex-1 leading-[1.5]">
              {b.nombre}
              {b.requisito && !tiene && <span className="block text-gris">{b.requisito.texto}</span>}
            </span>
            <button type="button" disabled={puesto} className="boton-pixel !px-1.5 !py-1 !text-[6px]" onClick={() => buzo(b.id)} data-prueba={`buzo-${b.id}`}>
              {puesto ? 'Puesto' : tiene ? 'Poner' : formatoPlata(precioTienda(partida, b.precio))}
            </button>
          </div>
        )
      })}
      <p className="mt-2 text-gris">Las pistas se compran con el botón Pista de la notebook.</p>
    </div>
  )
}
