import { useEffect, useRef, useState } from 'react'
import { useJuego } from '../store'
import { niveles } from '../levels'
import { formatoPlata, nivelDesbloqueado, porcentajeBarrio } from '../engine/juego'
import type { Partida, TonoPiel } from '../engine/juego'
import { tituloHonor } from '../engine/honor'
import { borrar, cargar, importarCodigo, RANURAS } from '../engine/guardado'
import type { Ranura } from '../engine/guardado'
import { ANIM_SKITCH, dibujarCuadro, hojaSkitch, urlGrafico } from '../graficos'
import { sonido } from '../audio'

function Fondo({ archivo, children, oscuro = 0.55 }: { archivo: string; children: React.ReactNode; oscuro?: number }) {
  return (
    <div className="relative min-h-screen">
      <img src={urlGrafico(archivo)} alt="" className="pixel fixed inset-0 h-full w-full object-cover" />
      <div className="fixed inset-0" style={{ background: `rgba(14,10,28,${oscuro})` }} />
      <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 p-6 font-pixel">{children}</div>
    </div>
  )
}

// ------------------------------------------------------------------ Redes de Developeric

const REDES = [
  { nombre: 'GitHub', url: 'https://github.com/developeric', icono: 'red_github' },
  { nombre: 'X', url: 'https://x.com/EricEsUnPajero', icono: 'red_x' },
  { nombre: 'Instagram', url: 'https://www.instagram.com/eeriction/', icono: 'red_instagram' },
]

function Redes() {
  return (
    <footer className="fixed inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 bg-noche/85 px-4 py-3" data-prueba="redes">
      <span className="flex items-center gap-2 text-[9px] text-oro">
        <img src={urlGrafico('ui/logo_estudio_notebook.png')} alt="" className="pixel h-[33px] w-[42px]" />
        Developeric Games
      </span>
      {REDES.map((r) => (
        <a
          key={r.nombre}
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-celeste"
          data-prueba={`red-${r.nombre.toLowerCase()}`}
          aria-label={r.nombre}
          title={r.nombre}
        >
          <img src={urlGrafico(`ui/${r.icono}.png`)} alt="" className="pixel h-10 w-10 object-contain" />
        </a>
      ))}
    </footer>
  )
}

// ------------------------------------------------------------------ Título

export function Titulo() {
  const irA = useJuego((s) => s.irA)
  const fundir = useJuego((s) => s.fundirMenu)
  const menuFundido = useJuego((s) => s.menuFundido)
  const cargarUltima = useJuego((s) => s.cargarUltimaPartida)
  // Se lee una vez al entrar al menú (la partida guardada no cambia mientras está abierto)
  const [ultima] = useState(() => useJuego.getState().ultimaPartida())
  return (
    <Fondo archivo="fondos/pantalla_titulo.png" oscuro={0}>
      {/* Después de la presentación, un velo negro se va aclarando y deja ver el menú */}
      {fundir && <div className="menu-velo pointer-events-none fixed inset-0 z-50 bg-black" onAnimationEnd={menuFundido} aria-hidden="true" />}
      {/* Justo debajo del cartel BYTE BANDIDO del fondo (que mide 320x180 y se escala para cubrir la pantalla) */}
      <div className="absolute inset-x-0 flex flex-col items-center gap-4 px-6" style={{ top: 'calc(50vh - 4 * max(100vw / 320, 100vh / 180) + 14px)' }}>
        <p className="text-center text-[11px] leading-[1.8] text-celeste drop-shadow-[2px_2px_0_#0e0a1c]">El Robin Hood de los datos · Aprendé SQL robando</p>
        <div className="flex w-64 flex-col items-stretch gap-3">
          <button type="button" className="boton-pixel boton-oro !text-[12px]" onClick={() => irA('ranuras')} data-prueba="jugar">
            JUGAR
          </button>
          {ultima && (
            <button type="button" className="boton-pixel !text-[11px]" onClick={cargarUltima} data-prueba="cargar-partida">
              Cargar Partida
              <span className="mt-1.5 block text-[7px] text-gris">
                Ranura {ultima.ranura} · Golpe {ultima.partida.nivel}
              </span>
            </button>
          )}
          <button type="button" className="boton-pixel !text-[11px]" onClick={() => irA('ajustes')} data-prueba="ajustes">
            Ajustes
          </button>
        </div>
        <p className="max-w-md text-center text-[8px] leading-[1.8] text-gris drop-shadow-[2px_2px_0_#0e0a1c]">
          Todos los personajes y lugares son inventados. Los "robos" pasan solo en la base de datos del juego.
        </p>
      </div>
      <Redes />
    </Fondo>
  )
}

// ------------------------------------------------------------------ Ranuras de guardado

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

// ------------------------------------------------------------------ Creador de personaje

export function Creador() {
  const imgs = useJuego((s) => s.imgs)
  const ranura = useJuego((s) => s.ranura)
  const empezar = useJuego((s) => s.empezarPartida)
  const irA = useJuego((s) => s.irA)
  const [tono, setTono] = useState<TonoPiel>('claro')
  const ref = useRef<HTMLCanvasElement>(null)
  const tonoRef = useRef(tono)
  tonoRef.current = tono

  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx || !imgs) return
    ctx.imageSmoothingEnabled = false
    let raf = 0
    const dibujar = (t: number) => {
      ctx.drawImage(imgs.fondos.barrio_las_moras, 100, 96, 120, 64, 0, 0, 120, 64)
      const a = ANIM_SKITCH.caminar
      dibujarCuadro(ctx, hojaSkitch(imgs, tonoRef.current, 'violeta'), a.fila, Math.floor((t / 1000) * a.fps) % a.cuadros, 16, 24, 52, 24)
      raf = requestAnimationFrame(dibujar)
    }
    raf = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(raf)
  }, [imgs])

  return (
    <Fondo archivo="fondos/barrio_las_moras.png">
      <h1 className="text-[16px] text-oro">¿QUIÉN ES SKITCH?</h1>
      <canvas ref={ref} width={120} height={64} className="pixel border-[3px] border-white" style={{ width: 480, height: 256, maxWidth: '90vw' }} aria-label="Vista previa de Skitch" />
      <p className="text-[10px]">Elegí el tono de piel de Skitch:</p>
      <div className="flex gap-4">
        {(['claro', 'oscuro'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`boton-pixel ${tono === t ? 'boton-oro' : ''}`}
            aria-pressed={tono === t}
            onClick={() => {
              sonido.clic()
              setTono(t)
            }}
            data-prueba={`tono-${t}`}
          >
            {t === 'claro' ? 'Claro' : 'Oscuro'}
          </button>
        ))}
      </div>
      <p className="max-w-md text-center text-[8px] leading-[1.8] text-gris">Lo podés cambiar después desde Ajustes, en el celular.</p>
      <div className="flex gap-4">
        <button type="button" className="boton-pixel" onClick={() => irA('ranuras')}>
          Volver
        </button>
        <button type="button" className="boton-pixel boton-oro" onClick={() => ranura && empezar(ranura, tono)} data-prueba="listo">
          ¡Listo!
        </button>
      </div>
    </Fondo>
  )
}

// ------------------------------------------------------------------ Mapa de golpes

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
      <h2 className="text-[11px] text-celeste">ACTO 1 · APRENDIZ DE LAS SOMBRAS</h2>
      <div className="grid w-full max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {niveles.map((n) => {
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

