// Fondo pixelado que usan todas las pantallas de menú.

import { urlGrafico } from '../../graficos'

export function Fondo({ archivo, children, oscuro = 0.55 }: { archivo: string; children: React.ReactNode; oscuro?: number }) {
  return (
    <div className="relative min-h-screen">
      <img src={urlGrafico(archivo)} alt="" className="pixel fixed inset-0 h-full w-full object-cover" />
      <div className="fixed inset-0" style={{ background: `rgba(14,10,28,${oscuro})` }} />
      <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 p-6 font-pixel">{children}</div>
    </div>
  )
}
