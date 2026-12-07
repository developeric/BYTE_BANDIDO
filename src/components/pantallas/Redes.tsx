// Pie del menú con las redes de Developeric.

import { urlGrafico } from '../../graficos'

const REDES = [
  { nombre: 'GitHub', url: 'https://github.com/developeric', icono: 'red_github' },
  { nombre: 'X', url: 'https://x.com/EricEsUnPajero', icono: 'red_x' },
  { nombre: 'Instagram', url: 'https://www.instagram.com/eeriction/', icono: 'red_instagram' },
]

export function Redes() {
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
