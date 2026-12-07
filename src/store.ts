// ============================================================
//  ESTADO DE LA PANTALLA (zustand)
//  Conecta la interfaz con el motor. El motor decide las reglas;
//  acá solo se guarda qué se está mostrando y se aplica lo que el
//  motor devuelve (salida de la notebook, diálogos, sonidos).
// ============================================================

import { create } from 'zustand'
import type { SqlJsStatic } from 'sql.js'
import type { LineaDialogo } from './levels'
import {
  responderPregunta,
  comprarArticulo,
  comprarBuzo,
  comprarPista,
  ejecutarNotebook,
  elegirOpcion,
  iniciarNivel,
  ingresarCodigo,
  nuevaPartida,
  pasoActual,
  agregarNota,
  borrarNota,
} from './engine/juego'
import type { ArticuloTienda, LineaTerminal, Partida, Resultado, ResumenNivel, TonoPiel } from './engine/juego'
import type { Buzo } from './engine/tienda'
import { cargar, guardar, RANURAS } from './engine/guardado'
import type { Ranura } from './engine/guardado'
import { niveles } from './levels'
import { AJUSTES_INICIALES, guardarAjustes, leerAjustes } from './ajustes'
import type { Ajustes } from './ajustes'
import { useMusica } from './musica'
import type { Imagenes, AnimSkitch } from './graficos'
import { activarSonido, activarVoces, ponerVolumen, sonido } from './audio'

export type Pantalla = 'carga' | 'presentacion' | 'titulo' | 'ajustes' | 'ranuras' | 'creador' | 'mapa' | 'juego'
export type AppCelular = 'inicio' | 'mensajes' | 'objetivos' | 'banco' | 'tienda' | 'libreta' | 'notas' | 'calculadora' | 'ajustes'

const MAX_LINEAS_TERMINAL = 200

/** Lo que tarda Developeric en llegar en willy, bajarse y abrir la notebook. */
export const DEVELOPERIC_LLEGA_MS = 2800
/** Lo que tarda en subirse a la moto e irse. */
export const DEVELOPERIC_SE_VA_MS = 1700

export interface EstadoDevelperic {
  fase: 'llega' | 'habla' | 'se_va'
  desde: number
}

interface Estado {
  SQL: SqlJsStatic | null
  imgs: Imagenes | null
  errorCarga: string | null
  pantalla: Pantalla
  ranura: Ranura | null
  partida: Partida | null
  terminal: LineaTerminal[]
  /** Cola de diálogo: se muestra la primera línea. */
  dialogo: LineaDialogo[]
  /** Historial de mensajes del celular. */
  mensajes: LineaDialogo[]
  /** Resumen del nivel recién ganado (se muestra cuando termina el diálogo). */
  resumen: ResumenNivel | null
  app: AppCelular
  /** Avisos sin leer en la app Objetivos. */
  avisoObjetivos: boolean
  /** Dato importante recién descubierto que el celular sugiere guardar en Notas. */
  notaSugerida: string | null
  /** Hay algo nuevo para anotar (punto rojo en el ícono de Notas). */
  avisoNotas: boolean
  guardarNota: (texto: string) => void
  borrarNota: (id: number) => void
  descartarNota: () => void
  /** Animación especial de Skitch y hasta cuándo dura. */
  animacion: { tipo: AnimSkitch; hasta: number } | null
  /** Momento en que Skitch fue atrapado (para la escena del patrullero). */
  atrapadoEn: number
  /** Momento en que algo pasó fuera de cámara (la escena se pone negra). */
  apagonEn: number
  /** Developeric en escena (trae las pistas en su moto). */
  developeric: EstadoDevelperic | null

  listo: (SQL: SqlJsStatic, imgs: Imagenes) => void
  fallo: (mensaje: string) => void
  irA: (p: Pantalla) => void
  /** Al terminar la presentación: el menú aparece de a poco desde negro. */
  entrarAlMenu: () => void
  fundirMenu: boolean
  menuFundido: () => void
  abrirApp: (a: AppCelular) => void
  empezarPartida: (ranura: Ranura, tono: TonoPiel) => void
  continuarPartida: (ranura: Ranura, p: Partida) => void
  jugarNivel: (id: number) => void
  notebook: (texto: string) => void
  elegir: (opcionId: string) => void
  codigo: (codigo: string) => void
  responder: (indice: number) => void
  pista: () => void
  comprar: (a: ArticuloTienda) => void
  buzo: (b: Buzo) => void
  cambiarTono: (t: TonoPiel) => void
  alternarSonido: () => void
  /** Ajustes del juego (valen para todas las partidas). */
  ajustes: Ajustes
  cambiarAjuste: <K extends keyof Ajustes>(k: K, v: Ajustes[K]) => void
  /** "Cargar Partida": la última ranura jugada, si existe y no está terminada. */
  ultimaPartida: () => { ranura: Ranura; partida: Partida } | null
  cargarUltimaPartida: () => void
  avanzarDialogo: () => void
  cerrarResumen: () => void
}

function leerDelNavegador(): Ajustes {
  try {
    return leerAjustes(window.localStorage)
  } catch {
    return { ...AJUSTES_INICIALES }
  }
}

/** Lleva los ajustes al sonido y a la página. */
function aplicarAjustes(a: Ajustes): void {
  activarSonido(a.sonido)
  ponerVolumen(a.volumen)
  activarVoces(a.voces)
  useMusica.getState().volumen(a.sonido, a.volumen, a.volumenMusica)
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('letra-grande', a.letraGrande)
}

let temporizadores: number[] = []
function limpiarTemporizadores(): void {
  temporizadores.forEach((t) => window.clearTimeout(t))
  temporizadores = []
}
function despues(ms: number, fn: () => void): void {
  temporizadores.push(window.setTimeout(fn, ms))
}

const CLAVE_ULTIMA = 'byte-bandido-ultima-ranura'

function persistir(ranura: Ranura | null, p: Partida | null): void {
  if (!ranura || !p) return
  try {
    guardar(window.localStorage, ranura, p)
    window.localStorage.setItem(CLAVE_ULTIMA, String(ranura))
  } catch {
    // Si el navegador no deja guardar (modo privado), el juego sigue igual.
  }
}

export const useJuego = create<Estado>((set, get) => {
  /** Aplica lo que devolvió el motor: partida, notebook, diálogo, sonidos y animaciones. */
  function aplicar(r: Resultado): void {
    const e = get()
    const ahora = performance.now()
    let terminal = r.efectos.includes('limpiar') ? [] : e.terminal
    terminal = [...terminal, ...r.salida].slice(-MAX_LINEAS_TERMINAL)

    let animacion = e.animacion
    if (r.efectos.includes('apagon')) {
      // Fuera de cámara: nada de festejos, solo oscuridad y un golpe sordo.
      animacion = null
      sonido.apagon()
    } else if (r.efectos.includes('atrapado')) {
      animacion = { tipo: 'atrapado', hasta: ahora + 3000 }
      sonido.sirena()
    } else if (r.efectos.includes('error')) {
      animacion = { tipo: 'susto', hasta: ahora + 700 }
      sonido.error()
    } else if (r.efectos.includes('nivel')) {
      animacion = { tipo: 'festejar', hasta: ahora + 2500 }
      sonido.nivel()
    } else if (r.efectos.includes('acierto')) {
      animacion = { tipo: 'festejar', hasta: ahora + 1200 }
      if (r.efectos.includes('dinero')) sonido.moneda()
      else sonido.acierto()
    } else if (r.efectos.includes('dinero')) {
      sonido.moneda()
    }

    // La pista la trae Developeric: su diálogo aparece cuando ya llegó y abrió la notebook.
    let dialogoAhora = r.dialogo
    if (r.efectos.includes('pista')) {
      dialogoAhora = []
      const lineas = r.dialogo
      const pista = r.pista
      sonido.motoLlega()
      despues(DEVELOPERIC_LLEGA_MS - 400, () => sonido.tecleo())
      despues(DEVELOPERIC_LLEGA_MS, () => {
        const ahoraE = get()
        set({
          developeric: { fase: 'habla', desde: performance.now() },
          dialogo: [...ahoraE.dialogo, ...lineas],
          mensajes: [...ahoraE.mensajes, ...lineas].slice(-150),
          terminal: pista ? [...ahoraE.terminal, { tipo: 'texto' as const, texto: `PISTA ${pista.numero}: ${pista.texto}` }].slice(-MAX_LINEAS_TERMINAL) : ahoraE.terminal,
        })
      })
    }

    const paso = pasoActual(r.partida)
    const hayEleccion = paso?.tipo === 'eleccion'
    const app: AppCelular = hayEleccion && r.efectos.includes('paso') ? 'objetivos' : e.app
    set({
      partida: r.partida,
      terminal,
      dialogo: [...e.dialogo, ...dialogoAhora],
      mensajes: [...e.mensajes, ...dialogoAhora].slice(-150),
      developeric: r.efectos.includes('pista') ? { fase: 'llega', desde: ahora } : e.developeric,
      resumen: r.resumen ?? e.resumen,
      animacion,
      atrapadoEn: r.efectos.includes('atrapado') ? ahora : e.atrapadoEn,
      apagonEn: r.efectos.includes('apagon') ? ahora : e.apagonEn,
      avisoObjetivos: hayEleccion && app !== 'objetivos',
      app,
      notaSugerida: r.notaSugerida ?? e.notaSugerida,
      avisoNotas: r.notaSugerida ? app !== 'notas' : e.avisoNotas,
    })
    if (r.notaSugerida) {
      const ahoraE = get()
      set({ terminal: [...ahoraE.terminal, { tipo: 'texto' as const, texto: `► Dato importante: ${r.notaSugerida}  (podés guardarlo en Notas del celular)` }].slice(-MAX_LINEAS_TERMINAL) })
    }
    persistir(get().ranura, r.partida)
  }

  return {
    SQL: null,
    imgs: null,
    errorCarga: null,
    pantalla: 'carga',
    fundirMenu: false,
    ajustes: AJUSTES_INICIALES,
    ranura: null,
    partida: null,
    terminal: [],
    dialogo: [],
    mensajes: [],
    resumen: null,
    app: 'inicio',
    avisoObjetivos: false,
    notaSugerida: null,
    avisoNotas: false,
    animacion: null,
    atrapadoEn: 0,
    apagonEn: 0,
    developeric: null,

    listo: (SQL, imgs) => {
      const ajustes = leerDelNavegador()
      aplicarAjustes(ajustes)
      useMusica.getState().preferencia(ajustes.musica)
      set({ SQL, imgs, ajustes, pantalla: ajustes.saltarPresentacion ? 'titulo' : 'presentacion' })
    },
    fallo: (mensaje) => set({ errorCarga: mensaje }),
    irA: (pantalla) => {
      sonido.clic()
      limpiarTemporizadores()
      set({ pantalla, developeric: null })
    },
    entrarAlMenu: () => set({ pantalla: 'titulo', fundirMenu: true }),
    menuFundido: () => set({ fundirMenu: false }),
    abrirApp: (app) => {
      sonido.clic()
      set({ app, avisoObjetivos: app === 'objetivos' ? false : get().avisoObjetivos, avisoNotas: app === 'notas' ? false : get().avisoNotas })
    },
    guardarNota: (texto) => {
      const { partida, ranura, notaSugerida } = get()
      if (!partida) return
      const p = agregarNota(partida, texto)
      set({ partida: p, notaSugerida: notaSugerida && notaSugerida.trim() === texto.trim() ? null : notaSugerida, avisoNotas: false })
      persistir(ranura, p)
      sonido.acierto()
    },
    borrarNota: (id) => {
      const { partida, ranura } = get()
      if (!partida) return
      const p = borrarNota(partida, id)
      set({ partida: p })
      persistir(ranura, p)
    },
    descartarNota: () => set({ notaSugerida: null, avisoNotas: false }),

    empezarPartida: (ranura, tono) => {
      const p = nuevaPartida(tono)
      set({ ranura, partida: p, mensajes: [], terminal: [], dialogo: [], resumen: null })
      persistir(ranura, p)
      get().jugarNivel(p.nivel)
    },
    continuarPartida: (ranura, p) => {
      set({ ranura, partida: p, mensajes: [], terminal: [], dialogo: [], resumen: null, pantalla: 'mapa' })
    },
    jugarNivel: (id) => {
      const p = get().partida
      if (!p) return
      limpiarTemporizadores()
      set({ pantalla: 'juego', terminal: [], dialogo: [], resumen: null, app: 'inicio', avisoObjetivos: false, notaSugerida: null, avisoNotas: false, animacion: null, developeric: null, atrapadoEn: 0, apagonEn: 0 })
      aplicar(iniciarNivel(p, id))
    },
    notebook: (texto) => {
      const { SQL, partida } = get()
      if (!SQL || !partida) return
      aplicar(ejecutarNotebook(SQL, partida, texto))
    },
    elegir: (opcionId) => {
      const { partida } = get()
      if (!partida) return
      aplicar(elegirOpcion(partida, opcionId))
    },
    codigo: (codigo) => {
      const { SQL, partida } = get()
      if (!SQL || !partida) return
      aplicar(ingresarCodigo(SQL, partida, codigo))
    },
    pista: () => {
      const { partida, developeric } = get()
      if (!partida || developeric) return
      aplicar(comprarPista(partida))
    },
    responder: (indice) => {
      const { partida } = get()
      if (!partida) return
      aplicar(responderPregunta(partida, indice))
    },
    comprar: (a) => {
      const { partida } = get()
      if (!partida) return
      aplicar(comprarArticulo(partida, a))
    },
    buzo: (b) => {
      const { partida } = get()
      if (!partida) return
      aplicar(comprarBuzo(partida, b))
    },
    cambiarTono: (tono) => {
      const { partida, ranura } = get()
      if (!partida) return
      const p = { ...partida, tono }
      set({ partida: p })
      persistir(ranura, p)
    },
    alternarSonido: () => get().cambiarAjuste('sonido', !get().ajustes.sonido),
    cambiarAjuste: (k, v) => {
      const ajustes = { ...get().ajustes, [k]: v }
      aplicarAjustes(ajustes)
      set({ ajustes })
      try {
        guardarAjustes(window.localStorage, ajustes)
      } catch {
        // Sin almacenamiento (modo privado): valen hasta cerrar la pestaña.
      }
    },
    ultimaPartida: () => {
      try {
        const terminada = (p: Partida) => niveles.every((n) => p.completados.includes(n.id))
        const r = Number(window.localStorage.getItem(CLAVE_ULTIMA))
        const ranura = RANURAS.find((x) => x === r)
        if (ranura) {
          const partida = cargar(window.localStorage, ranura)
          // Si ya completó todos los golpes, no hay nada para cargar
          return partida && !terminada(partida) ? { ranura, partida } : null
        }
        // Partidas guardadas antes de que existiera este botón: la primera ranura sin terminar
        for (const x of RANURAS) {
          const partida = cargar(window.localStorage, x)
          if (partida && !terminada(partida)) return { ranura: x, partida }
        }
        return null
      } catch {
        return null
      }
    },
    cargarUltimaPartida: () => {
      const u = get().ultimaPartida()
      if (!u) return
      sonido.clic()
      set({ ranura: u.ranura, partida: u.partida, mensajes: [], terminal: [], dialogo: [], resumen: null })
      get().jugarNivel(u.partida.nivel)
    },
    avanzarDialogo: () => {
      const { dialogo, developeric } = get()
      if (dialogo.length === 0) return
      sonido.dialogo()
      const resto = dialogo.slice(1)
      // Cuando Developeric termina de hablar, se sube a la moto y se va.
      if (developeric?.fase === 'habla' && !resto.some((l) => l.personaje === 'developeric')) {
        set({ dialogo: resto, developeric: { fase: 'se_va', desde: performance.now() } })
        sonido.motoSeVa()
        despues(DEVELOPERIC_SE_VA_MS, () => set({ developeric: null }))
        return
      }
      set({ dialogo: resto })
    },
    cerrarResumen: () => set({ resumen: null }),
  }
})
