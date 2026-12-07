import { useEffect } from 'react'
// Archivo .wasm de SQLite (en el navegador sql.js usa la variante "-browser").
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'
import { useJuego } from './store'
import { iniciarSql, iniciarSqlSinWasm } from './db/motor'
import { cargarImagenes } from './graficos'
import { Escena } from './components/Escena'
import { Notebook } from './components/Notebook'
import { Celular } from './components/celular'
import { Creador, Mapa, Ranuras, Titulo } from './components/pantallas'
import { Presentacion } from './components/Presentacion'
import { AjustesPantalla } from './components/AjustesPantalla'
import { ControlMusica } from './components/ControlMusica'

function Juego() {
  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-5 p-4 pt-12 lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Escena />
        <Notebook />
      </div>
      <div className="flex justify-center lg:sticky lg:top-12">
        <Celular />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <PantallaActual />
      <ControlMusica />
    </>
  )
}

function PantallaActual() {
  const pantalla = useJuego((s) => s.pantalla)
  const errorCarga = useJuego((s) => s.errorCarga)

  useEffect(() => {
    // Si el navegador no permite WebAssembly, se usa la versión en JavaScript puro.
    const sql = iniciarSql(() => wasmUrl).catch(() => iniciarSqlSinWasm())
    Promise.all([sql, cargarImagenes()])
      .then(([SQL, imgs]) => useJuego.getState().listo(SQL, imgs))
      .catch((e: unknown) => useJuego.getState().fallo(e instanceof Error ? e.message : String(e)))
  }, [])

  if (errorCarga) {
    return (
      <p role="alert" className="p-8 font-pixel text-[11px] leading-[1.8] text-rojo">
        No se pudo cargar el juego: {errorCarga}
      </p>
    )
  }

  switch (pantalla) {
    case 'carga':
      // Pantalla negra mientras carga (empalma con la presentación)
      return (
        <div className="fixed inset-0 bg-black" role="status">
          <span className="sr-only">Cargando…</span>
        </div>
      )
    case 'presentacion':
      return <Presentacion />
    case 'titulo':
      return <Titulo />
    case 'ajustes':
      return <AjustesPantalla />
    case 'ranuras':
      return <Ranuras />
    case 'creador':
      return <Creador />
    case 'mapa':
      return <Mapa />
    case 'juego':
      return <Juego />
  }
}
