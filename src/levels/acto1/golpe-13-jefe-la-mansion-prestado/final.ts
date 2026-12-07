import type { Condicion, LineaDialogo } from '../../tipos'

// Final del Acto 1: cambia según el honor con el que Skitch termina la mansión Prestado.
const BUENO: Condicion = { honorMin: 20 }
const MALO: Condicion = { honorMax: -20 }
const GRIS: Condicion = { todas: [{ honorMin: -19 }, { honorMax: 19 }] }

export const FINAL_DEL_ACTO_1: LineaDialogo[] = [
  { personaje: 'narrador', texto: 'El domingo, el barrio Las Moras amaneció con los faroles prendidos y los jubilados festejando en la plaza.', si: BUENO },
  { personaje: 'vera', texto: 'Skitch, con lo que encontraste puedo escribir la nota. Pero para hundir a Codicia necesitamos más pruebas.', si: BUENO },
  { personaje: 'selecta', texto: 'Estoy orgullosa de vos, nene. Ahora vamos por el pez gordo.', si: BUENO },

  { personaje: 'narrador', texto: 'El domingo, en Las Moras nadie salió a la vereda. Se corrió la voz de que el ladrón de la notebook le roba a cualquiera.', si: MALO },
  { personaje: 'selecta', texto: 'Te estás pareciendo a Codicia, Skitch. Todavía estás a tiempo de cambiar.', si: MALO },
  { personaje: 'bit', texto: '…cruu. (Bit se queda en la ventana, mirando para afuera.)', si: MALO },

  { personaje: 'narrador', texto: 'El domingo, el barrio no sabía si agradecerte o tenerte miedo.', si: GRIS },
  { personaje: 'selecta', texto: 'Tenés que decidir qué clase de ladrón querés ser, Skitch. Codicia no va a esperar.', si: GRIS },
]
