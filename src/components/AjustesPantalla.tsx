import { useEffect, useState } from 'react'
import { useJuego } from '../store'
import { VELOCIDADES } from '../ajustes'
import type { Ajustes } from '../ajustes'
import { urlGrafico } from '../graficos'
import { sonido } from '../audio'

/** ¿El juego está en pantalla completa? (se entera también si el jugador sale con Esc o F11) */
function usePantallaCompleta(): [boolean, () => void, boolean] {
  const [activa, setActiva] = useState(() => typeof document !== 'undefined' && !!document.fullscreenElement)
  useEffect(() => {
    const cambio = () => setActiva(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', cambio)
    return () => document.removeEventListener('fullscreenchange', cambio)
  }, [])
  const disponible = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
  const alternar = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    else void document.documentElement.requestFullscreen().catch(() => undefined)
  }
  return [activa, alternar, disponible]
}

/** Fila de botones donde se elige una sola opción. */
function Opciones<T extends string | boolean>({
  nombre,
  valor,
  opciones,
  alElegir,
  prueba,
}: {
  nombre: string
  valor: T
  opciones: { valor: T; texto: string }[]
  alElegir: (v: T) => void
  prueba: string
}) {
  return (
    <div role="radiogroup" aria-label={nombre} className="flex flex-wrap gap-2">
      {opciones.map((o) => {
        const elegida = o.valor === valor
        return (
          <button
            key={String(o.valor)}
            type="button"
            role="radio"
            aria-checked={elegida}
            onClick={() => alElegir(o.valor)}
            className={`boton-pixel !px-3 !py-2 !text-[9px] ${elegida ? 'boton-oro' : ''}`}
            data-prueba={`${prueba}-${String(o.valor)}`}
          >
            {o.texto}
          </button>
        )
      })}
    </div>
  )
}

function Fila({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b-2 border-dashed border-[#3a3c52] py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="sm:max-w-[45%]">
        <p className="text-[10px] text-oro">{titulo}</p>
        {ayuda && <p className="mt-2 text-[8px] leading-[1.7] text-gris">{ayuda}</p>}
      </div>
      {children}
    </div>
  )
}

const SI_NO = [
  { valor: true, texto: 'Sí' },
  { valor: false, texto: 'No' },
]

export function AjustesPantalla() {
  const ajustes = useJuego((s) => s.ajustes)
  const cambiar = useJuego((s) => s.cambiarAjuste)
  const irA = useJuego((s) => s.irA)
  const [completa, alternarCompleta, hayCompleta] = usePantallaCompleta()

  const poner = <K extends keyof Ajustes>(k: K, v: Ajustes[K]) => {
    cambiar(k, v)
    if (k !== 'sonido' || v) sonido.clic()
  }

  // Volver con Esc (salvo que se esté saliendo de la pantalla completa)
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) irA('titulo')
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [irA])

  return (
    <div className="relative min-h-screen font-pixel">
      <img src={urlGrafico('fondos/pantalla_titulo.png')} alt="" className="pixel fixed inset-0 h-full w-full object-cover" />
      <div className="fixed inset-0 bg-[rgba(14,10,28,0.82)]" />
      <main className="relative mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 p-6">
        <h1 className="text-center text-[18px] text-oro drop-shadow-[3px_3px_0_#0e0a1c]">AJUSTES</h1>

        <section className="border-[3px] border-white bg-noche2/95 px-5 py-2 shadow-[4px_4px_0_#0e0a1c]" aria-label="Sonido">
          <Fila titulo="Sonido">
            <Opciones nombre="Sonido" prueba="ajuste-sonido" valor={ajustes.sonido} alElegir={(v) => poner('sonido', v)} opciones={[{ valor: true, texto: 'Encendido' }, { valor: false, texto: 'Apagado' }]} />
          </Fila>
          <Fila titulo="Volumen general" ayuda={ajustes.sonido ? undefined : 'Prendé el sonido para escucharlo.'}>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={ajustes.volumen}
                disabled={!ajustes.sonido}
                onChange={(e) => cambiar('volumen', Number(e.target.value))}
                onPointerUp={() => sonido.moneda()}
                onKeyUp={() => sonido.moneda()}
                className="volumen-pixel w-44"
                aria-label="Volumen general"
                data-prueba="ajuste-volumen"
              />
              <span className="w-12 text-right text-[10px]">{ajustes.volumen}%</span>
            </div>
          </Fila>
          <Fila titulo="Volumen de la música" ayuda={ajustes.sonido ? 'Solo la música: los efectos siguen con el volumen general.' : 'Prendé el sonido para escucharla.'}>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={ajustes.volumenMusica}
                disabled={!ajustes.sonido}
                onChange={(e) => cambiar('volumenMusica', Number(e.target.value))}
                className="volumen-pixel w-44"
                aria-label="Volumen de la música"
                data-prueba="ajuste-volumen-musica"
              />
              <span className="w-12 text-right text-[10px]">{ajustes.volumenMusica}%</span>
            </div>
          </Fila>
          <Fila titulo="Voces de los personajes" ayuda="Los bips de cuando hablan. Los demás sonidos siguen.">
            <Opciones nombre="Voces de los personajes" prueba="ajuste-voces" valor={ajustes.voces} alElegir={(v) => poner('voces', v)} opciones={[{ valor: true, texto: 'Encendidas' }, { valor: false, texto: 'Apagadas' }]} />
          </Fila>
        </section>

        <section className="border-[3px] border-white bg-noche2/95 px-5 py-2 shadow-[4px_4px_0_#0e0a1c]" aria-label="Juego">
          <Fila titulo="Velocidad del texto" ayuda="Cómo aparecen los diálogos.">
            <Opciones nombre="Velocidad del texto" prueba="ajuste-velocidad" valor={ajustes.velocidadTexto} alElegir={(v) => poner('velocidadTexto', v)} opciones={VELOCIDADES.map((v) => ({ valor: v.id, texto: v.nombre }))} />
          </Fila>
          <Fila titulo="Tamaño de letra" ayuda="En la notebook y en los diálogos.">
            <Opciones nombre="Tamaño de letra" prueba="ajuste-letra" valor={ajustes.letraGrande} alElegir={(v) => poner('letraGrande', v)} opciones={[{ valor: false, texto: 'Normal' }, { valor: true, texto: 'Grande' }]} />
          </Fila>
          <Fila titulo="Saltar la presentación" ayuda="Ir directo al menú al abrir el juego.">
            <Opciones nombre="Saltar la presentación" prueba="ajuste-saltar" valor={ajustes.saltarPresentacion} alElegir={(v) => poner('saltarPresentacion', v)} opciones={SI_NO} />
          </Fila>
          {hayCompleta && (
            <Fila titulo="Pantalla completa" ayuda="También podés usar F11.">
              <button type="button" onClick={alternarCompleta} className="boton-pixel !px-3 !py-2 !text-[9px]" data-prueba="ajuste-pantalla-completa">
                {completa ? 'Salir' : 'Activar'}
              </button>
            </Fila>
          )}
        </section>

        <p className="text-center text-[8px] text-gris">Los ajustes se guardan solos y valen para todas las partidas.</p>
        <div className="flex justify-center">
          <button type="button" onClick={() => irA('titulo')} className="boton-pixel" data-prueba="ajustes-volver">
            Volver
          </button>
        </div>
      </main>
    </div>
  )
}
