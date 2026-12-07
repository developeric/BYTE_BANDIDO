import { useJuego } from '../store'
import { formatoPlata, porcentajeBarrio, siguienteNivel } from '../engine/juego'
import { tituloHonor } from '../engine/honor'

/** Cartel de "golpe completado" (y de fin de acto en los golpes 13 y 27). */
export function Resumen() {
  const resumen = useJuego((s) => s.resumen)
  const hayDialogo = useJuego((s) => s.dialogo.length > 0)
  const partida = useJuego((s) => s.partida)
  const jugar = useJuego((s) => s.jugarNivel)
  const irA = useJuego((s) => s.irA)
  const cerrar = useJuego((s) => s.cerrarResumen)
  if (!resumen || hayDialogo || !partida) return null

  const sig = siguienteNivel(partida)
  const honor = tituloHonor(partida.honor)
  // Último golpe de cada acto
  const finDeActo = resumen.nivel === 13 ? 1 : resumen.nivel === 27 ? 2 : null

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-noche/70 p-3" data-prueba="resumen">
      <div className="w-full max-w-md border-[3px] border-white bg-panel p-4 font-pixel text-[10px] leading-[1.8] shadow-[0_0_0_3px_#0e0a1c]">
        <h2 className="mb-3 text-center text-[13px] text-oro">{finDeActo ? `FIN DEL ACTO ${finDeActo}` : resumen.trampa ? '¡ERA UNA TRAMPA!' : '¡GOLPE COMPLETADO!'}</h2>
        <p className="mb-2 text-center text-gris">{resumen.titulo}</p>
        {resumen.trampa && <p className="mb-2 text-rojo">Mamba te estaba esperando. Lo que averiguaste sirve igual… si salís de la comisaría.</p>}
        {resumen.rejugando ? (
          <p className="mb-2">Golpe repetido: no suma plata ni honor.</p>
        ) : (
          <ul className="mb-3">
            <li>Pago del golpe: {formatoPlata(resumen.botinFijo)}</li>
            {resumen.sinErrores && <li className="text-terminal">Sin errores: +{formatoPlata(resumen.bonus)}</li>}
          </ul>
        )}
        <ul className="mb-4 border-t-2 border-white/30 pt-2">
          <li>Botín total: {formatoPlata(partida.botin)}</li>
          <li>Barrio: {porcentajeBarrio(partida)}%</li>
          <li className={honor.lado === 'bueno' ? 'text-oro' : honor.lado === 'malo' ? 'text-rojo' : ''}>Honor: {honor.titulo}</li>
        </ul>
        {finDeActo === 1 && <p className="mb-4 text-celeste">Se viene el Acto 2: La banda del Bit. Desde ahora, tus decisiones cambian la historia.</p>}
        {finDeActo === 2 && sig === null && <p className="mb-4 text-celeste">El Acto 3 llega pronto. Podés repetir cualquier golpe desde el mapa.</p>}
        <div className="flex flex-wrap justify-center gap-3">
          {sig !== null && (
            <button type="button" className="boton-pixel boton-oro" onClick={() => jugar(sig)} data-prueba="siguiente">
              Siguiente golpe
            </button>
          )}
          <button
            type="button"
            className="boton-pixel"
            onClick={() => {
              cerrar()
              irA('mapa')
            }}
            data-prueba="ir-mapa"
          >
            Mapa
          </button>
        </div>
      </div>
    </div>
  )
}
