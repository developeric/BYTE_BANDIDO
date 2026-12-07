import { useEffect, useState } from 'react'
import { useJuego } from '../store'
import { NOMBRES, retratoDe, urlRetrato } from '../graficos'
import { sonido } from '../audio'
import { msPorLetra } from '../ajustes'

/** Caja de diálogo con retrato. El texto aparece letra por letra. */
export function Dialogo() {
  const linea = useJuego((s) => s.dialogo[0])
  const quedan = useJuego((s) => s.dialogo.length)
  const tono = useJuego((s) => s.partida?.tono ?? 'claro')
  const avanzar = useJuego((s) => s.avanzarDialogo)
  const velocidad = useJuego((s) => msPorLetra(s.ajustes.velocidadTexto))
  const [letras, setLetras] = useState(0)

  useEffect(() => {
    setLetras(0)
    if (!linea) return
    // Texto instantáneo: aparece todo junto (y sin bips de voz)
    if (velocidad === 0) {
      setLetras(linea.texto.length + 1)
      return
    }
    const id = window.setInterval(() => {
      setLetras((n) => {
        if (n >= linea.texto.length) {
          window.clearInterval(id)
          return n
        }
        return n + 1
      })
    }, velocidad)
    return () => window.clearInterval(id)
  }, [linea, velocidad])

  // Cada personaje "habla" con bips de su propio tono (uno cada dos letras que aparecen)
  useEffect(() => {
    if (!linea || letras === 0 || letras > linea.texto.length || letras % 2 === 0) return
    const letra = linea.texto[letras - 1]
    if (/[\p{L}\p{N}]/u.test(letra)) sonido.voz(linea.personaje, letra)
  }, [letras, linea])

  // Espacio o Enter avanzan, salvo que se esté escribiendo en la notebook o en otro campo.
  useEffect(() => {
    if (!linea) return
    const alTeclear = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        clic()
      }
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  })

  if (!linea) return null
  const completo = letras >= linea.texto.length
  function clic() {
    if (!linea) return
    if (letras < linea.texto.length) setLetras(linea.texto.length)
    else avanzar()
  }
  const retrato = retratoDe(linea.personaje, tono)
  const narrador = linea.personaje === 'narrador'

  return (
    <button
      type="button"
      onClick={clic}
      data-prueba="dialogo"
      className="absolute inset-x-3 top-[34px] flex min-h-[24%] cursor-pointer items-start gap-3 border-[3px] border-white bg-noche/95 p-3 text-left font-pixel shadow-[0_0_0_3px_#0e0a1c]"
    >
      {retrato && <img src={urlRetrato(retrato)} alt="" className="pixel h-16 w-16 shrink-0 sm:h-20 sm:w-20" />}
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        {!narrador && <span className="text-[length:calc(10px*var(--letra))] text-oro">{NOMBRES[linea.personaje]}</span>}
        <span className={`text-[length:calc(10px*var(--letra))] leading-[1.7] sm:text-[length:calc(11px*var(--letra))] ${narrador ? 'italic text-celeste' : ''}`}>{linea.texto.slice(0, letras)}</span>
      </span>
      <span className="self-end text-[length:calc(9px*var(--letra))] text-gris">
        {completo ? <span className="cursor-parpadeo">▼</span> : null} {quedan > 1 ? `${quedan - 1}+` : ''}
      </span>
    </button>
  )
}
