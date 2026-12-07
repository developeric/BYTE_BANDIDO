// El celular de Skitch: marco, barra de estado y la app abierta.

import { useJuego } from '../../store'
import { urlGrafico } from '../../graficos'
import { ESCALA, PANTALLA } from './comun'
import { Inicio } from './Inicio'
import { Mensajes } from './Mensajes'
import { Objetivos } from './Objetivos'
import { Banco } from './Banco'
import { Tienda } from './Tienda'
import { Libreta } from './Libreta'
import { Ajustes } from './Ajustes'
import { Notas, SugerenciaNota } from './Notas'
import { Calculadora } from './Calculadora'

/** El celular de Skitch, con sus apps. */
export function Celular() {
  const app = useJuego((s) => s.app)
  const abrir = useJuego((s) => s.abrirApp)
  const aviso = useJuego((s) => s.avisoObjetivos)
  const contenido = { inicio: <Inicio />, mensajes: <Mensajes />, objetivos: <Objetivos />, banco: <Banco />, tienda: <Tienda />, libreta: <Libreta />, notas: <Notas />, calculadora: <Calculadora />, ajustes: <Ajustes /> }[app]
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
        <SugerenciaNota />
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
