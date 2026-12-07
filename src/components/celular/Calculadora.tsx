// App Calculadora: + − × ÷ y % para sacar cuentas (por ejemplo, el 5 % de un saldo).

import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Titulo } from './comun'

type Operador = '+' | '-' | '×' | '÷'

function operar(a: number, op: Operador, b: number): number {
  switch (op) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '×':
      return a * b
    case '÷':
      return b === 0 ? NaN : a / b
  }
}

/** Número para mostrar: sin notación científica rara y sin decimales de más. */
function mostrar(n: number): string {
  if (!Number.isFinite(n)) return 'Error'
  const r = Math.round(n * 1e8) / 1e8
  return String(r).length > 14 ? r.toPrecision(10).replace(/\.?0+$/, '') : String(r)
}

const TECLAS: (string | null)[][] = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', null, '.', '='],
]

export function Calculadora() {
  const [pantalla, setPantalla] = useState('0')
  const [guardado, setGuardado] = useState<number | null>(null)
  const [op, setOp] = useState<Operador | null>(null)
  const [nuevo, setNuevo] = useState(true)

  const tocar = (t: string) => {
    if (pantalla === 'Error' && t !== 'C') return
    if (/^[0-9]$/.test(t)) {
      setPantalla(nuevo || pantalla === '0' ? t : (pantalla + t).slice(0, 14))
      setNuevo(false)
    } else if (t === '.') {
      if (nuevo) setPantalla('0.')
      else if (!pantalla.includes('.')) setPantalla(pantalla + '.')
      setNuevo(false)
    } else if (t === 'C') {
      setPantalla('0')
      setGuardado(null)
      setOp(null)
      setNuevo(true)
    } else if (t === '⌫') {
      if (nuevo) return
      setPantalla(pantalla.length > 1 ? pantalla.slice(0, -1) : '0')
    } else if (t === '%') {
      setPantalla(mostrar(Number(pantalla) / 100))
      setNuevo(true)
    } else if (t === '=') {
      if (op === null || guardado === null) return
      setPantalla(mostrar(operar(guardado, op, Number(pantalla))))
      setGuardado(null)
      setOp(null)
      setNuevo(true)
    } else {
      // + − × ÷: si ya había una cuenta pendiente, la resuelve primero (como una calculadora común)
      const actual = Number(pantalla)
      const acumulado = op !== null && guardado !== null && !nuevo ? operar(guardado, op, actual) : actual
      setGuardado(acumulado)
      setPantalla(mostrar(acumulado))
      setOp(t as Operador)
      setNuevo(true)
    }
  }

  const teclado = (e: KeyboardEvent<HTMLDivElement>) => {
    const mapa: Record<string, string> = { '*': '×', x: '×', '/': '÷', Enter: '=', Backspace: '⌫', Escape: 'C', Delete: 'C', ',': '.' }
    const t = mapa[e.key] ?? e.key
    if (/^[0-9]$/.test(t) || ['+', '-', '×', '÷', '=', '⌫', 'C', '.', '%'].includes(t)) {
      e.preventDefault()
      e.stopPropagation()
      tocar(t)
    }
  }

  return (
    <div onKeyDown={teclado} tabIndex={0} className="outline-none" aria-label="Calculadora (también se usa con el teclado)" data-prueba="calculadora">
      <Titulo>CALCULADORA</Titulo>
      <div className="mb-2 border-2 border-white/40 bg-[#0c1a10] px-2 py-1.5 text-right font-mono">
        <p className="h-3 text-[8px] text-terminal/60">{guardado !== null && op ? `${mostrar(guardado)} ${op}` : ''}</p>
        <p className="truncate text-[16px] text-terminal" aria-live="polite" data-prueba="calc-pantalla">
          {pantalla}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {TECLAS.flat().map((t, i) =>
          t === null ? null : (
            <button
              key={i}
              type="button"
              onClick={() => tocar(t)}
              className={`boton-pixel !px-0 !py-2 !text-[10px] ${t === '0' ? 'col-span-2' : ''} ${t === '=' ? 'boton-oro' : ''} ${['÷', '×', '-', '+', '%'].includes(t) ? 'text-oro' : ''}`}
              aria-label={{ '÷': 'dividido', '×': 'por', '-': 'menos', '+': 'más', '=': 'igual', '⌫': 'borrar', C: 'borrar todo', '%': 'por ciento', '.': 'coma' }[t] ?? t}
              data-prueba={`calc-${t}`}
            >
              {t === '-' ? '−' : t === '⌫' ? 'DEL' : t}
            </button>
          ),
        )}
      </div>
      <p className="mt-2 leading-[1.6] text-gris">Para el 5 % de un saldo: saldo × 5 % =</p>
    </div>
  )
}
