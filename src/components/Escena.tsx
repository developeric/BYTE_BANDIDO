import { useEffect, useRef } from 'react'
import { useJuego } from '../store'
import { buscarNivel, nivelTerminado } from '../engine/juego'
import { ANIM_SKITCH, dibujarCuadro, FONDOS_CON_LLUVIA, hojaSkitch } from '../graficos'
import { Hud } from './Hud'
import { Dialogo } from './Dialogo'
import { Teclado } from './Teclado'
import { Resumen } from './Resumen'

const X_SKITCH = 140
const Y_PISO = 120 // y del sprite (16x24) para que pise la vereda en y=144

/** La escena en pixel art (canvas 320x180) con el HUD, el diálogo y los paneles encima. */
export function Escena() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false
    let raf = 0

    const dibujar = (t: number) => {
      const { imgs, partida, animacion, atrapadoEn } = useJuego.getState()
      if (imgs && partida) {
        const nivel = buscarNivel(partida.nivel)
        ctx.clearRect(0, 0, 320, 180)
        ctx.drawImage(imgs.fondos[nivel.fondo], 0, 0)

        // Personajes secundarios (respiran: 2 cuadros)
        for (const a of nivel.actores) {
          const hoja = imgs.npc[a.sprite]
          const cuadro = Math.floor(t / 500) % 2
          if (a.sprite === 'bit') {
            const vuela = Math.floor(t / 4000) % 2 === 1
            dibujarCuadro(ctx, hoja, vuela ? 2 : 0, Math.floor(t / (vuela ? 120 : 600)) % 2, 16, 16, a.x, vuela ? 70 + Math.sin(t / 300) * 6 : 128, a.espejo)
          } else {
            dibujarCuadro(ctx, hoja, 0, cuadro, 16, 24, a.x, Y_PISO, a.espejo)
          }
        }

        // Skitch
        let anim: keyof typeof ANIM_SKITCH = nivelTerminado(partida) ? 'quieto' : 'hackear'
        if (animacion && t < animacion.hasta) anim = animacion.tipo
        const a = ANIM_SKITCH[anim]
        const cuadro = Math.floor((t / 1000) * a.fps) % a.cuadros
        const dy = anim === 'festejar' && cuadro === 1 ? -4 : 0
        dibujarCuadro(ctx, hojaSkitch(imgs, partida.tono, partida.buzo), a.fila, cuadro, 16, 24, X_SKITCH, Y_PISO + dy)

        // Patrullero cuando atrapan a Skitch
        const desde = t - atrapadoEn
        if (atrapadoEn > 0 && desde >= 0 && desde < 3000) {
          const x = Math.max(176, 320 - desde * 0.25)
          dibujarCuadro(ctx, imgs.patrullero, 0, Math.floor(t / 200) % 2, 48, 24, x, 146)
        }

        // Lluvia en exteriores
        if (FONDOS_CON_LLUVIA.includes(nivel.fondo)) {
          ctx.drawImage(imgs.lluvia, (Math.floor(t / 80) % 3) * 320, 0, 320, 180, 0, 0, 320, 180)
        }

        // Bordes rojos cuando la sospecha es alta
        if (partida.sospecha >= 70 && Math.floor(t / 400) % 2 === 0) {
          ctx.fillStyle = 'rgba(214, 60, 60, 0.35)'
          ctx.fillRect(0, 0, 320, 4)
          ctx.fillRect(0, 176, 320, 4)
          ctx.fillRect(0, 0, 4, 180)
          ctx.fillRect(316, 0, 4, 180)
        }
      }
      raf = requestAnimationFrame(dibujar)
    }
    raf = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="relative w-full select-none" style={{ aspectRatio: '16 / 9' }}>
      <canvas ref={canvasRef} width={320} height={180} className="pixel absolute inset-0 h-full w-full borde-pixel" aria-label="Escena del golpe" />
      <Hud />
      <Teclado />
      <Dialogo />
      <Resumen />
    </div>
  )
}
