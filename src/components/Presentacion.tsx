import { useEffect, useRef } from 'react'
import { useJuego } from '../store'
import { urlGrafico } from '../graficos'
import { sonido } from '../audio'

/**
 * Presentación de Developeric Games (video pregenerado, ver herramientas/video/presentacion.py):
 * pantalla negra → aparece el logo → el logo se desarma en código → el menú aparece de a poco.
 */

// Momentos del video (segundos) en que suenan los efectos
const JINGLE = 0.9
const DESARME = 3.3
// Por si el video no arranca o no termina, no dejamos al jugador trabado
const LIMITE_MS = 9000

export function Presentacion() {
  const entrar = useJuego((s) => s.entrarAlMenu)
  const video = useRef<HTMLVideoElement>(null)
  const reducido = typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

  useEffect(() => {
    let terminado = false
    let cuadro = 0
    const sonados = { jingle: false, desarme: false }
    const terminar = () => {
      if (terminado) return
      terminado = true
      entrar()
    }
    const saltar = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') terminar()
    }
    window.addEventListener('keydown', saltar)
    const limite = window.setTimeout(terminar, reducido ? 2500 : LIMITE_MS)

    const v = video.current
    if (v && !reducido) {
      // Los sonidos van sincronizados con el video
      const mirar = () => {
        if (terminado) return
        if (!sonados.jingle && v.currentTime >= JINGLE) {
          sonados.jingle = true
          sonido.presentacion()
        }
        if (!sonados.desarme && v.currentTime >= DESARME) {
          sonados.desarme = true
          sonido.desarmarCodigo()
        }
        cuadro = requestAnimationFrame(mirar)
      }
      cuadro = requestAnimationFrame(mirar)
      v.addEventListener('ended', terminar)
      v.addEventListener('error', terminar)
      v.play().catch(terminar)
    }

    return () => {
      terminado = true
      cancelAnimationFrame(cuadro)
      window.clearTimeout(limite)
      window.removeEventListener('keydown', saltar)
      v?.removeEventListener('ended', terminar)
      v?.removeEventListener('error', terminar)
    }
  }, [entrar, reducido])

  return (
    <button
      type="button"
      onClick={() => entrar()}
      className="fixed inset-0 flex cursor-pointer items-center justify-center bg-black"
      data-prueba="presentacion"
      aria-label="Developeric Games. Tocá para saltar la presentación"
    >
      {reducido ? (
        <img src={urlGrafico('ui/logo_estudio.png')} alt="" className="pixel h-[75vh] max-w-[90vw] object-contain" />
      ) : (
        <video
          ref={video}
          src={`${import.meta.env.BASE_URL}video/presentacion.mp4`}
          className="pixel h-full w-full object-contain"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      )}
    </button>
  )
}
