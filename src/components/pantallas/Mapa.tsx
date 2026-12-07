// Mapa de golpes, agrupado por acto.

import { useJuego } from '../../store'
import { niveles } from '../../levels'
import { formatoPlata, nivelDesbloqueado, porcentajeBarrio } from '../../engine/juego'
import { tituloHonor } from '../../engine/honor'
import { Fondo } from './Fondo'

const ACTOS = [
  { acto: 1, nombre: 'APRENDIZ DE LAS SOMBRAS' },
  { acto: 2, nombre: 'LA BANDA DEL BIT' },
  { acto: 3, nombre: 'EL GRAN GOLPE' },
] as const

const TIPOS: Record<string, string> = { tutorial: 'TUTORIAL', consulta: 'CONSULTA', banco: 'BANCO', caja: 'CAJA FUERTE', dilema: 'DILEMA', jefe: 'JEFE' }

export function Mapa() {
  const partida = useJuego((s) => s.partida)
  const jugar = useJuego((s) => s.jugarNivel)
  const irA = useJuego((s) => s.irA)
  if (!partida) return null
  const honor = tituloHonor(partida.honor)
  return (
    <Fondo archivo="fondos/barrio_las_moras.png" oscuro={0.7}>
      <h1 className="text-[16px] text-oro">MAPA DE PUERTO REGISTRO</h1>
      <p className="text-center text-[9px] leading-[1.8]">
        Botín {formatoPlata(partida.botin)} · Barrio {porcentajeBarrio(partida)}% ·{' '}
        <span className={honor.lado === 'bueno' ? 'text-oro' : honor.lado === 'malo' ? 'text-rojo' : ''}>{honor.titulo}</span>
      </p>
      {ACTOS.filter((a) => niveles.some((n) => n.acto === a.acto)).map(({ acto, nombre }) => (
        <section key={acto} className="flex w-full flex-col items-center gap-3" aria-label={`Acto ${acto}`}>
          <h2 className="text-[11px] text-celeste">ACTO {acto} · {nombre}</h2>
          <div className="grid w-full max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {niveles.filter((n) => n.acto === acto).map((n) => {
              const hecho = partida.completados.includes(n.id)
              const libre = nivelDesbloqueado(partida, n.id)
              return (
                <button
                  key={n.id}
                  type="button"
                  disabled={!libre}
                  onClick={() => jugar(n.id)}
                  data-prueba={`mapa-nivel-${n.id}`}
                  className={`border-[3px] p-3 text-left text-[9px] leading-[1.8] ${libre ? 'border-white bg-panel/95 hover:bg-[#3a2e66]' : 'border-white/30 bg-noche/90 text-gris'}`}
                >
                  <span className="flex justify-between">
                    <span className="text-oro">GOLPE {n.id}</span>
                    <span className={n.tipo === 'banco' || n.tipo === 'dilema' ? 'text-rojo' : n.tipo === 'jefe' || n.tipo === 'tutorial' ? 'text-oro' : 'text-celeste'}>{TIPOS[n.tipo]}</span>
                  </span>
                  <span className="block">{n.titulo}</span>
                  <span className="block text-gris">
                    {hecho ? '✔ Completado · ' : libre ? '▶ Disponible · ' : 'Bloqueado · '}
                    {n.concepto}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <div className="flex gap-3">
        <button type="button" className="boton-pixel" onClick={() => irA('titulo')}>
          Menú principal
        </button>
        {partida.completados.length < niveles.length && (
          <button type="button" className="boton-pixel boton-oro" onClick={() => jugar(niveles.find((n) => !partida.completados.includes(n.id))!.id)} data-prueba="mapa-siguiente">
            Siguiente golpe
          </button>
        )}
      </div>
    </Fondo>
  )
}
