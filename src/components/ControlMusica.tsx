import { useEffect } from 'react'
import { useJuego } from '../store'
import { escucharPrimerToque, useMusica } from '../musica'
import type { ListaMusica } from '../musica'
import type { Pantalla } from '../store'

/** Qué música va en cada pantalla (null: ninguna todavía). */
const LISTA_DE: Record<Pantalla, ListaMusica | null> = {
  carga: null,
  presentacion: null,
  titulo: 'menu',
  ajustes: 'menu',
  ranuras: 'menu',
  creador: 'menu',
  mapa: 'juego',
  juego: 'juego',
}

/** Íconos dibujados con cuadraditos (pixel art), así se ven igual en todos lados. */
function Icono({ filas }: { filas: string[] }) {
  return (
    <svg viewBox={`0 0 ${filas[0].length} ${filas.length}`} className="h-3 w-3" shapeRendering="crispEdges" aria-hidden="true">
      {filas.flatMap((f, y) => [...f].map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null)))}
    </svg>
  )
}
const ANTERIOR = ['X....X', 'X...XX', 'X..XXX', 'X.XXXX', 'X..XXX', 'X...XX', 'X....X']
const SIGUIENTE = ['X....X', 'XX...X', 'XXX..X', 'XXXX.X', 'XXX..X', 'XX...X', 'X....X']
const PLAY = ['X.....', 'XXX...', 'XXXXX.', 'XXXXXX', 'XXXXX.', 'XXX...', 'X.....']
const PAUSA = ['XX..XX', 'XX..XX', 'XX..XX', 'XX..XX', 'XX..XX', 'XX..XX', 'XX..XX']

/** Botones de música arriba a la derecha: anterior, play/pausa y siguiente. */
export function ControlMusica() {
  const pantalla = useJuego((s) => s.pantalla)
  const cambiarAjuste = useJuego((s) => s.cambiarAjuste)
  const { tema, sonando, habilitada, siguiente, anterior, alternar, ponerLista } = useMusica()
  const lista = LISTA_DE[pantalla]

  useEffect(() => escucharPrimerToque(), [])
  useEffect(() => {
    if (lista) ponerLista(lista)
  }, [lista, ponerLista])

  if (!lista) return null
  const boton = 'boton-pixel !px-2 !py-1.5 text-white'
  return (
    <div className="fixed right-2 top-2 z-40 flex items-center gap-1.5 font-pixel" role="group" aria-label="Música" data-prueba="control-musica">
      <span className="mr-1 hidden max-w-[220px] truncate text-[8px] text-gris drop-shadow-[2px_2px_0_#0e0a1c] sm:block" aria-live="polite" data-prueba="tema-actual">
        {sonando && !habilitada ? '♪ Tocá cualquier tecla' : `♪ ${tema.titulo}`}
      </span>
      <button type="button" className={boton} onClick={anterior} aria-label="Tema anterior" title="Tema anterior" data-prueba="musica-anterior">
        <Icono filas={ANTERIOR} />
      </button>
      <button
        type="button"
        className={boton}
        onClick={() => {
          cambiarAjuste('musica', !sonando)
          alternar()
        }}
        aria-label={sonando ? 'Pausar la música' : 'Reproducir la música'}
        title={sonando ? 'Pausar la música' : 'Reproducir la música'}
        data-prueba="musica-play"
      >
        <Icono filas={sonando ? PAUSA : PLAY} />
      </button>
      <button type="button" className={boton} onClick={siguiente} aria-label="Tema siguiente" title="Tema siguiente" data-prueba="musica-siguiente">
        <Icono filas={SIGUIENTE} />
      </button>
    </div>
  )
}
