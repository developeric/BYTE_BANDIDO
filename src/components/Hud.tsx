import { useJuego } from '../store'
import { buscarNivel, formatoPlata, porcentajeBarrio } from '../engine/juego'
import { tituloHonor } from '../engine/honor'
import { urlIcono } from '../graficos'

/** Barra superior: golpe, botín, sospecha, honor y barrio. */
export function Hud() {
  const partida = useJuego((s) => s.partida)
  if (!partida) return null
  const nivel = buscarNivel(partida.nivel)
  const honor = tituloHonor(partida.honor)
  const colorSospecha = partida.sospecha >= 70 ? 'bg-rojo' : partida.sospecha >= 40 ? 'bg-oro' : 'bg-verde'

  return (
    <div className="absolute inset-x-[3px] top-[3px] flex flex-wrap items-center gap-x-4 gap-y-1 bg-noche/85 px-3 py-2 font-pixel text-[9px] leading-none">
      <span className="text-oro" data-prueba="hud-nivel">
        GOLPE {nivel.id}
      </span>
      <span className="flex items-center gap-1" title="Tu botín">
        <img src={urlIcono('moneda_chica')} alt="" className="pixel h-3 w-3" />
        <span data-prueba="hud-botin">{formatoPlata(partida.botin)}</span>
      </span>
      <span className="flex items-center gap-1" title={`Sospecha policial: ${partida.sospecha} de 100`}>
        <img src={urlIcono('sirena')} alt="" className="pixel h-3 w-3" />
        <span className="relative block h-3 w-24 border-2 border-white bg-noche" role="meter" aria-label="Sospecha" aria-valuemin={0} aria-valuemax={100} aria-valuenow={partida.sospecha}>
          <span className={`absolute inset-y-0 left-0 ${colorSospecha}`} style={{ width: `${partida.sospecha}%` }} />
        </span>
        <span data-prueba="hud-sospecha">{partida.sospecha}</span>
      </span>
      <span className="flex items-center gap-1" title={honor.descripcion}>
        {honor.lado !== 'gris' && <img src={urlIcono(honor.lado === 'bueno' ? 'honor_aureola' : 'honor_cuernos')} alt="" className="pixel h-3 w-3" />}
        <span className={honor.lado === 'bueno' ? 'text-oro' : honor.lado === 'malo' ? 'text-rojo' : 'text-gris'} data-prueba="hud-honor">
          {honor.titulo} ({partida.honor > 0 ? '+' : ''}
          {partida.honor})
        </span>
      </span>
      <span className="ml-auto text-celeste" title="Plata devuelta al barrio">
        BARRIO {porcentajeBarrio(partida)}%
      </span>
    </div>
  )
}
