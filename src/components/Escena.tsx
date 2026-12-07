import { useEffect, useRef } from 'react'
import { DEVELOPERIC_LLEGA_MS, DEVELOPERIC_SE_VA_MS, useJuego } from '../store'
import type { EstadoDevelperic } from '../store'
import type { Imagenes } from '../graficos'
import { buscarNivel, cumple, nivelTerminado } from '../engine/juego'
import { ANIM_SKITCH, dibujarCuadro, FONDOS_CON_LLUVIA, hojaSkitch } from '../graficos'
import { Hud } from './Hud'
import { Dialogo } from './Dialogo'
import { Teclado } from './Teclado'
import { Resumen } from './Resumen'
import { Pizarra } from './Pizarra'

const X_SKITCH = 140
/** Cuánto dura la escena a oscuras cuando algo pasa fuera de cámara. */
const APAGON_MS = 3400
const Y_PISO = 120 // y del sprite (16x24) para que pise la vereda en y=144

// ---------------- Developeric y su moto ----------------
const MOTO_W = 56
const MOTO_H = 48
const Y_MOTO = 96 // las ruedas pisan la vereda (y=143)
const X_PARADA = 24 // dónde estaciona la moto
const X_DEV = X_PARADA + 50 // dónde se para Developeric, al lado de la moto
const LLEGADA_MOVIMIENTO = 2000
const BAJARSE = 2400

const suave = (x: number) => 1 - (1 - x) * (1 - x) // frena al final
const acelera = (x: number) => x * x // arranca despacio

function dibujarDeveloperic(ctx: CanvasRenderingContext2D, imgs: Imagenes, dev: EstadoDevelperic, ahora: number): void {
  const t = ahora - dev.desde
  const rueda = Math.floor(ahora / 100) % 2
  const andando = (x: number, willy: boolean, rodando: boolean) =>
    dibujarCuadro(ctx, imgs.developericMoto, willy ? 1 : 0, rodando ? rueda : 0, MOTO_W, MOTO_H, x, Y_MOTO)
  const estacionado = (fila: number) => {
    ctx.drawImage(imgs.motoEstacionada, Math.round(X_PARADA), Y_MOTO)
    dibujarCuadro(ctx, imgs.developeric, fila, Math.floor(ahora / 350) % 2, 16, 24, X_DEV, Y_PISO)
  }

  if (dev.fase === 'llega') {
    if (t < LLEGADA_MOVIMIENTO) {
      const x = -MOTO_W + (X_PARADA + MOTO_W) * suave(t / LLEGADA_MOVIMIENTO)
      andando(x, t > 450 && t < 1500, true)
    } else if (t < BAJARSE) {
      andando(X_PARADA, false, false)
    } else {
      estacionado(t < DEVELOPERIC_LLEGA_MS - 150 ? 0 : 1)
    }
  } else if (dev.fase === 'habla') {
    estacionado(1)
  } else {
    if (t < 300) {
      estacionado(0)
    } else {
      const avance = Math.min(1, (t - 300) / (DEVELOPERIC_SE_VA_MS - 300))
      const x = X_PARADA + (330 - X_PARADA) * acelera(avance)
      andando(x, t > 650, true)
    }
  }
}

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

        // Personajes secundarios (respiran: 2 cuadros). Algunos solo están según tus decisiones.
        for (const a of nivel.actores) {
          if (!cumple(a.si, partida)) continue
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

        // Developeric llega en willy, se baja, abre la notebook y después se va
        const dev = useJuego.getState().developeric
        if (dev) dibujarDeveloperic(ctx, imgs, dev, t)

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

        // Fuera de cámara: la escena se funde a negro, se queda así y vuelve de a poco
        const apagonEn = useJuego.getState().apagonEn
        const dA = t - apagonEn
        if (apagonEn > 0 && dA >= 0 && dA < APAGON_MS) {
          const opacidad = dA < 400 ? dA / 400 : dA > APAGON_MS - 700 ? (APAGON_MS - dA) / 700 : 1
          ctx.fillStyle = `rgba(0, 0, 0, ${Math.floor(opacidad * 6) / 6})`
          ctx.fillRect(0, 0, 320, 180)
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
      <Pizarra />
      <Dialogo />
      <Resumen />
    </div>
  )
}
