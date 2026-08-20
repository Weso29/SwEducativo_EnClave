/**
 * Calificacion e IPC para el seed.
 *
 * Reimplementa la misma formula de src/lib/evaluacion.ts y src/lib/ipc.ts sin
 * los alias de ruta de Next, para que `tsx prisma/seed.ts` corra sin depender
 * del resolvedor de la aplicacion. Las pruebas unitarias verifican que ambas
 * implementaciones coinciden (tests/unit/ipc.test.ts).
 */

type PreguntaMinima = {
  id: string;
  competencia: string;
  respuesta: string;
};

type RespuestaMinima = {
  preguntaId: string;
  opcionId: string;
};

export type ResultadoCompetenciaSeed = {
  clave: string;
  nombre: string;
  aciertos: number;
  total: number;
  pct: number;
  peso: number;
};

const NOMBRES: Record<string, string> = {
  conocimientos: "Conocimientos juridicos generales",
  razonamiento: "Razonamiento juridico y argumentacion",
  procesal: "Derecho procesal y direccion del proceso",
  etica: "Etica judicial y regimen disciplinario",
  gestion: "Gestion judicial y competencias digitales",
  "penal-sustantivo": "Derecho penal sustantivo",
  "penal-procesal": "Sistema penal acusatorio",
  investigacion: "Direccion de la investigacion",
  "etica-fiscal": "Etica y regimen disciplinario",
};

const PESOS: Record<string, number> = {
  conocimientos: 0.35,
  razonamiento: 0.25,
  procesal: 0.2,
  etica: 0.1,
  gestion: 0.1,
  "penal-sustantivo": 0.35,
  "penal-procesal": 0.3,
  investigacion: 0.25,
  "etica-fiscal": 0.1,
};

/**
 * Reparte por rondas una pregunta de cada competencia, empezando por la de
 * mayor peso. Espeja seleccionarPreguntas() de src/lib/concursos.ts para que
 * el historial sembrado cubra las mismas competencias que la prueba real.
 */
export function seleccionarPreguntasSeed<T extends { competencia: string }>(
  preguntas: T[],
  cantidad: number,
): T[] {
  if (preguntas.length <= cantidad) return preguntas;

  const porCompetencia = new Map<string, T[]>();
  for (const pregunta of preguntas) {
    const grupo = porCompetencia.get(pregunta.competencia) ?? [];
    grupo.push(pregunta);
    porCompetencia.set(pregunta.competencia, grupo);
  }

  const claves = [...porCompetencia.keys()].sort((a, b) => {
    const diferencia = (PESOS[b] ?? 0) - (PESOS[a] ?? 0);
    return diferencia !== 0 ? diferencia : a.localeCompare(b);
  });

  const seleccion: T[] = [];
  let ronda = 0;

  while (seleccion.length < cantidad) {
    let anadida = false;
    for (const clave of claves) {
      if (seleccion.length >= cantidad) break;
      const pregunta = porCompetencia.get(clave)?.[ronda];
      if (pregunta) {
        seleccion.push(pregunta);
        anadida = true;
      }
    }
    if (!anadida) break;
    ronda++;
  }

  return seleccion;
}

export function calificarSeed(
  preguntas: PreguntaMinima[],
  respuestas: RespuestaMinima[],
) {
  const mapa = new Map(respuestas.map((r) => [r.preguntaId, r.opcionId]));
  const acumulado = new Map<string, { aciertos: number; total: number }>();
  let correctas = 0;

  for (const p of preguntas) {
    const acierto = mapa.get(p.id) === p.respuesta;
    if (acierto) correctas++;
    const actual = acumulado.get(p.competencia) ?? { aciertos: 0, total: 0 };
    actual.total++;
    if (acierto) actual.aciertos++;
    acumulado.set(p.competencia, actual);
  }

  const porCompetencia: ResultadoCompetenciaSeed[] = [...acumulado.entries()]
    .map(([clave, { aciertos, total }]) => ({
      clave,
      nombre: NOMBRES[clave] ?? clave,
      aciertos,
      total,
      pct: total === 0 ? 0 : Math.round((aciertos / total) * 100),
      peso: PESOS[clave] ?? 1,
    }))
    .sort((a, b) => b.peso - a.peso || a.nombre.localeCompare(b.nombre));

  return {
    correctas,
    total: preguntas.length,
    puntaje:
      preguntas.length === 0
        ? 0
        : Math.round((correctas / preguntas.length) * 100),
    porCompetencia,
  };
}

export function ipcSeed(
  porCompetencia: ResultadoCompetenciaSeed[],
  coberturaFormativa: number,
  intentosRealizados: number,
): number {
  const pesoTotal = porCompetencia.reduce((s, c) => s + c.peso, 0);
  const desempeno =
    pesoTotal <= 0
      ? 0
      : porCompetencia.reduce((s, c) => s + c.pct * (c.peso / pesoTotal), 0);

  const consistencia = (Math.min(intentosRealizados, 5) / 5) * 100;

  return Math.round(
    0.55 * desempeno + 0.25 * coberturaFormativa + 0.2 * consistencia,
  );
}
