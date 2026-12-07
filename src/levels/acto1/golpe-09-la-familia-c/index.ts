import type { Nivel } from '../../tipos'

// Golpe 9 · La familia C
export const golpe09: Nivel = {
  id: 9,
  acto: 1,
  titulo: 'La familia C',
  tipo: 'consulta',
  concepto: 'LIKE y %',
  fondo: 'barrio_las_moras',
  actores: [{ sprite: 'bit', x: 200 }],
  tablas: ['vecinos'],
  escenaIntro: [
    { personaje: 'vera', texto: 'Codicia pone familiares en todos lados. Buscá a todos los que tienen un apellido que empieza con "Cod".' },
    { personaje: 'selecta', texto: 'Para buscar "algo que empieza con…" se usa LIKE con un %. El % significa "cualquier cosa después".' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: "Mostrá todas las columnas de los vecinos cuyo apellido empieza con 'Cod'.",
      solucion: "SELECT * FROM vecinos WHERE apellido LIKE 'Cod%';",
      ordenImporta: false,
      pistas: [
        "Con = solo encontrás apellidos exactos. Con LIKE 'Cod%' encontrás todos los que empiezan con Cod.",
        "SELECT * FROM vecinos WHERE apellido LIKE '___%';",
        "SELECT * FROM vecinos WHERE apellido LIKE 'Cod%';",
      ],
    },
  ],
  botin: 22_000,
  escenaFinal: [
    { personaje: 'skitch', texto: 'Clemente Codicia, su sobrino Bruno… ¿y Rita Codazzi? ¿Abogada?' },
    { personaje: 'vera', texto: 'La abogada de Codicia. Cambió una letra del apellido para que nadie la relacione. Buen trabajo.' },
  ],
}
