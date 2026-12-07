// Creador de personaje: elegir el tono de piel de Skitch.

import { useEffect, useRef, useState } from 'react'
import { useJuego } from '../../store'
import type { TonoPiel } from '../../engine/juego'
import { ANIM_SKITCH, dibujarCuadro, hojaSkitch } from '../../graficos'
import { sonido } from '../../audio'
import { Fondo } from './Fondo'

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
