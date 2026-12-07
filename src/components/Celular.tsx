import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useJuego } from '../store'
import type { AppCelular } from '../store'
import { formatoPlata, pasoActual, porcentajeBarrio, precioTienda } from '../engine/juego'
import { tituloHonor } from '../engine/honor'
import { BUZOS, MATE_BAJA_SOSPECHA, PRECIOS, GUANTES_NIVELES } from '../engine/tienda'
import { LIBRETA } from '../engine/libreta'
import { niveles } from '../levels'
import { exportarCodigo } from '../engine/guardado'
import { NOMBRES, retratoDe, urlGrafico, urlIcono, urlRetrato } from '../graficos'

const ESCALA = 3
// Pantalla dentro de ui/celular_marco.png: x=8, y=20, 80x129 píxeles.
const PANTALLA = { x: 8 * ESCALA, y: 20 * ESCALA, w: 80 * ESCALA, h: 129 * ESCALA }

const APPS: { id: AppCelular; nombre: string; icono: string }[] = [
  { id: 'objetivos', nombre: 'Objetivos', icono: 'app_objetivos' },
  { id: 'mensajes', nombre: 'Mensajes', icono: 'app_mensajes' },
  { id: 'banco', nombre: 'Banco', icono: 'app_banco' },
  { id: 'tienda', nombre: 'Tienda', icono: 'tienda' },
  { id: 'libreta', nombre: 'Libreta', icono: 'libreta' },
  { id: 'ajustes', nombre: 'Ajustes', icono: 'app_ajustes' },
]

function Titulo({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 border-b-2 border-white/30 pb-1 text-[9px] text-oro">{children}</h3>
}

// ------------------------------------------------------------------ Apps

function Inicio() {
  const abrir = useJuego((s) => s.abrirApp)
  const aviso = useJuego((s) => s.avisoObjetivos)
  return (
    <div className="grid grid-cols-3 gap-x-2 gap-y-4 pt-4">
      {APPS.map((a) => (
        <button key={a.id} type="button" onClick={() => abrir(a.id)} className="relative flex flex-col items-center gap-1 text-[7px] hover:text-oro" data-prueba={`app-${a.id}`}>
          <img src={urlIcono(a.icono)} alt="" className="pixel h-12 w-12" />
          {a.nombre}
          {a.id === 'objetivos' && aviso && <span className="absolute right-1 top-0 h-3 w-3 border-2 border-white bg-rojo" aria-label="Nuevo objetivo" />}
        </button>
      ))}
    </div>
  )
}

function Mensajes() {
  const mensajes = useJuego((s) => s.mensajes)
  const tono = useJuego((s) => s.partida?.tono ?? 'claro')
  const fin = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Baja el scroll de la pantalla del celular (sin mover la página).
    const pantalla = fin.current?.closest('.scroll-pixel')
    if (pantalla) pantalla.scrollTop = pantalla.scrollHeight
  }, [mensajes])
  return (
    <div>
      <Titulo>MENSAJES</Titulo>
      {mensajes.length === 0 && <p className="text-gris">Sin mensajes.</p>}
      {mensajes.map((m, i) => {
        const r = retratoDe(m.personaje, tono)
        return (
          <div key={i} className="mb-2 flex gap-1.5">
            {r ? <img src={urlRetrato(r)} alt="" className="pixel h-6 w-6 shrink-0" /> : <span className="w-6 shrink-0" />}
            <p className="leading-[1.6]">
              {m.personaje !== 'narrador' && <span className="text-oro">{NOMBRES[m.personaje]}: </span>}
              <span className={m.personaje === 'narrador' ? 'text-celeste' : ''}>{m.texto}</span>
            </p>
          </div>
        )
      })}
      <div ref={fin} />
    </div>
  )
}

function Objetivos() {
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
        const etiqueta = o.etiqueta === 'sobra' ? ['LE SOBRA', 'bg-oro text-noche'] : o.etiqueta === 'necesita' ? ['LO NECESITA', 'bg-rojo'] : ['DECISIÓN', 'bg-celeste text-noche']
        return (
          <div key={o.id} className={`mb-3 border-2 p-2 ${o.bloqueada ? 'border-white/20 opacity-60' : 'border-white/60'}`} data-prueba={`opcion-${o.id}`}>
            <div className="mb-1 flex items-center gap-2">
              <img src={o.retrato === 'codicia' ? urlRetrato('codicia') : urlRetrato(retratoDe(o.retrato, partida.tono) ?? 'vecino')} alt="" className="pixel h-8 w-8" />
              <div>
                <p className="text-[8px] text-white">{o.nombre}</p>
                <span className={`mt-1 inline-block px-1 py-0.5 text-[6px] ${etiqueta[1]}`}>{etiqueta[0]}</span>
              </div>
            </div>
            <p className="mb-2 leading-[1.6] text-gris">{o.descripcion}</p>
            {o.bloqueada ? (
              <p className="leading-[1.6] text-rojo">BLOQUEADO: {o.bloqueada}</p>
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

function Banco() {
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

function Tienda() {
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

function Libreta() {
  const partida = useJuego((s) => s.partida)
  const [abierta, setAbierta] = useState<string | null>(null)
  if (!partida) return null
  const conceptos = niveles.filter((n) => partida.completados.includes(n.id)).map((n) => n.concepto)
  return (
    <div>
      <Titulo>LIBRETA SQL</Titulo>
      <p className="mb-2 text-gris">
        {conceptos.length} de {niveles.length} páginas
      </p>
      {conceptos.length === 0 && <p className="leading-[1.6] text-gris">Ganá golpes para llenar la libreta.</p>}
      {conceptos.map((c) => {
        const e = LIBRETA[c]
        return (
          <div key={c} className="mb-2 border-2 border-white/40">
            <button type="button" className="w-full p-1.5 text-left text-white hover:text-oro" onClick={() => setAbierta(abierta === c ? null : c)}>
              {abierta === c ? '▼' : '▶'} {e.titulo}
            </button>
            {abierta === c && (
              <div className="space-y-1.5 px-1.5 pb-2 leading-[1.6]">
                <p>{e.queHace}</p>
                <p className="text-celeste">Como: {e.analogia}</p>
                <p className="break-words font-mono text-[10px] text-terminal">{e.ejemplo}</p>
                <p className="text-rojo">Ojo: {e.errorComun}</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Ajustes() {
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

// ------------------------------------------------------------------ Celular

/** El celular de Skitch, con sus apps. */
export function Celular() {
  const app = useJuego((s) => s.app)
  const abrir = useJuego((s) => s.abrirApp)
  const aviso = useJuego((s) => s.avisoObjetivos)
  const contenido = { inicio: <Inicio />, mensajes: <Mensajes />, objetivos: <Objetivos />, banco: <Banco />, tienda: <Tienda />, libreta: <Libreta />, ajustes: <Ajustes /> }[app]
  const ahora = new Date()

  return (
    <div className={`relative shrink-0 ${aviso ? 'vibrar' : ''}`} style={{ width: 96 * ESCALA, height: 168 * ESCALA }} aria-label="Celular" data-prueba="celular">
      <img src={urlGrafico('ui/celular_marco.png')} alt="" className="pixel absolute inset-0 h-full w-full" />
      <div className="absolute flex flex-col bg-[#14102a] font-pixel text-[7px] text-white" style={{ left: PANTALLA.x, top: PANTALLA.y, width: PANTALLA.w, height: PANTALLA.h }}>
        <div className="flex items-center justify-between bg-noche px-2 py-1 text-[7px] text-gris">
          <span>
            {String(ahora.getHours()).padStart(2, '0')}:{String(ahora.getMinutes()).padStart(2, '0')}
          </span>
          <span>SKITCH ▮▮▮</span>
        </div>
        <div className="scroll-pixel flex-1 overflow-y-auto px-2 py-2">{contenido}</div>
        {app !== 'inicio' && (
          <button type="button" onClick={() => abrir('inicio')} className="border-t-2 border-white/30 bg-noche py-1.5 text-[7px] hover:text-oro" data-prueba="cel-inicio">
            ◀ Volver
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => abrir('inicio')}
        aria-label="Botón de inicio del celular"
        className="absolute rounded-full"
        style={{ left: 42 * ESCALA, top: 153 * ESCALA, width: 12 * ESCALA, height: 12 * ESCALA }}
      />
    </div>
  )
}
