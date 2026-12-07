// App Banco: botín, honor y lo que recibió el barrio.

import { useJuego } from '../../store'
import { formatoPlata, porcentajeBarrio } from '../../engine/juego'
import { tituloHonor } from '../../engine/honor'
import { Titulo } from './comun'

export function Banco() {
  const partida = useJuego((s) => s.partida)
  if (!partida) return null
  const honor = tituloHonor(partida.honor)
  const posicion = ((partida.honor + 100) / 200) * 100
  return (
    <div>
      <Titulo>BANCO SOMBRA</Titulo>
      <p className="text-gris">Tu cuenta secreta</p>
      <p className="mb-3 text-[12px] text-oro" data-prueba="banco-botin">
        {formatoPlata(partida.botin)}
      </p>
      <p className="mb-1 text-gris">Devuelto al barrio ({porcentajeBarrio(partida)}%)</p>
      <div className="mb-3 h-3 border-2 border-white bg-noche">
        <div className="h-full bg-celeste" style={{ width: `${porcentajeBarrio(partida)}%` }} />
      </div>
      <p className="mb-1 text-gris">Honor: {partida.honor}</p>
      <div className="relative mb-1 h-3 border-2 border-white" style={{ background: 'linear-gradient(90deg, #d63c3c 0 40%, #5c5e74 40% 60%, #fcd040 60% 100%)' }}>
        <div className="absolute -top-1 h-4 w-1 bg-white" style={{ left: `calc(${posicion}% - 2px)` }} />
      </div>
      <p className={`mb-1 ${honor.lado === 'bueno' ? 'text-oro' : honor.lado === 'malo' ? 'text-rojo' : ''}`} data-prueba="banco-honor">
        {honor.titulo}
      </p>
      <p className="mb-3 leading-[1.6] text-gris">{honor.descripcion}</p>
      <Titulo>ÚLTIMOS GOLPES</Titulo>
      {partida.robos.length === 0 && <p className="text-gris">Todavía nada.</p>}
      {[...partida.robos]
        .reverse()
        .slice(0, 8)
        .map((r, i) => (
          <p key={i} className="mb-1 leading-[1.6]">
            <span className="text-gris">G{r.nivel} </span>
            {r.victima}: {formatoPlata(r.monto)}{' '}
            <span className={r.honor > 0 ? 'text-oro' : r.honor < 0 ? 'text-rojo' : 'text-gris'}>
              ({r.honor > 0 ? '+' : ''}
              {r.honor})
            </span>
          </p>
        ))}
    </div>
  )
}
