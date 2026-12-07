// Menú principal: Jugar, Cargar Partida y Ajustes.

import { useState } from 'react'
import { useJuego } from '../../store'
import { Fondo } from './Fondo'
import { Redes } from './Redes'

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
