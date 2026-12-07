// App Inicio: la grilla de apps.

import { useJuego } from '../../store'
import { urlIcono } from '../../graficos'
import { APPS } from './comun'

export function Inicio() {
  const abrir = useJuego((s) => s.abrirApp)
  const aviso = useJuego((s) => s.avisoObjetivos)
  const avisoNotas = useJuego((s) => s.avisoNotas)
  return (
    <div className="grid grid-cols-3 gap-x-2 gap-y-4 pt-4">
      {APPS.map((a) => (
        <button key={a.id} type="button" onClick={() => abrir(a.id)} className="relative flex flex-col items-center gap-1 text-[7px] hover:text-oro" data-prueba={`app-${a.id}`}>
          <img src={urlIcono(a.icono)} alt="" className="pixel h-12 w-12" />
          {a.nombre}
          {a.id === 'objetivos' && aviso && <span className="absolute right-1 top-0 h-3 w-3 border-2 border-white bg-rojo" aria-label="Nuevo objetivo" />}
          {a.id === 'notas' && avisoNotas && <span className="absolute right-1 top-0 h-3 w-3 border-2 border-white bg-oro" aria-label="Dato para anotar" />}
        </button>
      ))}
    </div>
  )
}
