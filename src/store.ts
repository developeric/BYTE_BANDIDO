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
  comprarArticulo,
  comprarBuzo,
  comprarPista,
  ejecutarNotebook,
  elegirOpcion,
  iniciarNivel,
  ingresarCodigo,
  nuevaPartida,
  pasoActual,
} from './engine/juego'
import type { ArticuloTienda, LineaTerminal, Partida, Resultado, ResumenNivel, TonoPiel } from './engine/juego'
import type { Buzo } from './engine/tienda'
import { guardar } from './engine/guardado'
import type { Ranura } from './engine/guardado'
import type { Imagenes, AnimSkitch } from './graficos'
import { activarSonido, sonido } from './audio'

export type Pantalla = 'carga' | 'titulo' | 'ranuras' | 'creador' | 'mapa' | 'juego'
export type AppCelular = 'inicio' | 'mensajes' | 'objetivos' | 'banco' | 'tienda' | 'libreta' | 'ajustes'

const MAX_LINEAS_TERMINAL = 200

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
  /** Animación especial de Skitch y hasta cuándo dura. */
  animacion: { tipo: AnimSkitch; hasta: number } | null
  /** Momento en que Skitch fue atrapado (para la escena del patrullero). */
  atrapadoEn: number

  listo: (SQL: SqlJsStatic, imgs: Imagenes) => void
  fallo: (mensaje: string) => void
  irA: (p: Pantalla) => void
  abrirApp: (a: AppCelular) => void
  empezarPartida: (ranura: Ranura, tono: TonoPiel) => void
  continuarPartida: (ranura: Ranura, p: Partida) => void
  jugarNivel: (id: number) => void
  notebook: (texto: string) => void
  elegir: (opcionId: string) => void
  codigo: (codigo: string) => void
  pista: () => void
  comprar: (a: ArticuloTienda) => void
  buzo: (b: Buzo) => void
  cambiarTono: (t: TonoPiel) => void
  alternarSonido: () => void
  avanzarDialogo: () => void
  cerrarResumen: () => void
}

function persistir(ranura: Ranura | null, p: Partida | null): void {
  if (!ranura || !p) return
  try {
    guardar(window.localStorage, ranura, p)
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
    if (r.efectos.includes('atrapado')) {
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

    const paso = pasoActual(r.partida)
    const hayEleccion = paso?.tipo === 'eleccion'
    const app: AppCelular = hayEleccion && r.efectos.includes('paso') ? 'objetivos' : e.app
    set({
      partida: r.partida,
      terminal,
      dialogo: [...e.dialogo, ...r.dialogo],
      mensajes: [...e.mensajes, ...r.dialogo].slice(-150),
      resumen: r.resumen ?? e.resumen,
      animacion,
      atrapadoEn: r.efectos.includes('atrapado') ? ahora : e.atrapadoEn,
      avisoObjetivos: hayEleccion && app !== 'objetivos',
      app,
    })
    persistir(get().ranura, r.partida)
  }

  return {
    SQL: null,
    imgs: null,
    errorCarga: null,
    pantalla: 'carga',
    ranura: null,
    partida: null,
    terminal: [],
    dialogo: [],
    mensajes: [],
    resumen: null,
    app: 'inicio',
    avisoObjetivos: false,
    animacion: null,
    atrapadoEn: 0,

    listo: (SQL, imgs) => set({ SQL, imgs, pantalla: 'titulo' }),
    fallo: (mensaje) => set({ errorCarga: mensaje }),
    irA: (pantalla) => {
      sonido.clic()
      set({ pantalla })
    },
    abrirApp: (app) => {
      sonido.clic()
      set({ app, avisoObjetivos: app === 'objetivos' ? false : get().avisoObjetivos })
    },

    empezarPartida: (ranura, tono) => {
      const p = nuevaPartida(tono)
      activarSonido(p.sonido)
      set({ ranura, partida: p, mensajes: [], terminal: [], dialogo: [], resumen: null })
      persistir(ranura, p)
      get().jugarNivel(1)
    },
    continuarPartida: (ranura, p) => {
      activarSonido(p.sonido)
      set({ ranura, partida: p, mensajes: [], terminal: [], dialogo: [], resumen: null, pantalla: 'mapa' })
    },
    jugarNivel: (id) => {
      const p = get().partida
      if (!p) return
      set({ pantalla: 'juego', terminal: [], dialogo: [], resumen: null, app: 'inicio', avisoObjetivos: false, animacion: null })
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
      const { partida } = get()
      if (!partida) return
      aplicar(comprarPista(partida))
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
    alternarSonido: () => {
      const { partida, ranura } = get()
      if (!partida) return
      const p = { ...partida, sonido: !partida.sonido }
      activarSonido(p.sonido)
      set({ partida: p })
      persistir(ranura, p)
    },
    avanzarDialogo: () => {
      const d = get().dialogo
      if (d.length === 0) return
      sonido.dialogo()
      set({ dialogo: d.slice(1) })
    },
    cerrarResumen: () => set({ resumen: null }),
  }
})
