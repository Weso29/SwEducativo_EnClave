import type { Competencia, ResultadoCompetencia } from "@/lib/ipc";

/**
 * Calificacion de diagnosticos y simulacros. Pura y compartida por ambos
 * flujos para que un mismo conjunto de respuestas produzca siempre el mismo
 * resultado.
 */

export type PreguntaCalificable = {
  id: string;
  competencia: string;
  respuesta: string;
};

export type RespuestaUsuario = {
  preguntaId: string;
  opcionId: string;
};

export type ResultadoEvaluacion = {
  correctas: number;
  total: number;
  puntaje: number;
  porCompetencia: ResultadoCompetencia[];
};

export function calificar(
  preguntas: PreguntaCalificable[],
  respuestas: RespuestaUsuario[],
  competencias: Competencia[],
): ResultadoEvaluacion {
  const mapaRespuestas = new Map(
    respuestas.map((r) => [r.preguntaId, r.opcionId]),
  );
  const mapaCompetencias = new Map(competencias.map((c) => [c.clave, c]));

  const acumulado = new Map<string, { aciertos: number; total: number }>();
  let correctas = 0;

  for (const pregunta of preguntas) {
    const elegida = mapaRespuestas.get(pregunta.id);
    const acierto = elegida !== undefined && elegida === pregunta.respuesta;
    if (acierto) correctas++;

    const actual = acumulado.get(pregunta.competencia) ?? {
      aciertos: 0,
      total: 0,
    };
    actual.total++;
    if (acierto) actual.aciertos++;
    acumulado.set(pregunta.competencia, actual);
  }

  const porCompetencia: ResultadoCompetencia[] = [...acumulado.entries()].map(
    ([clave, { aciertos, total }]) => {
      const meta = mapaCompetencias.get(clave);
      return {
        clave,
        nombre: meta?.nombre ?? clave,
        aciertos,
        total,
        pct: total === 0 ? 0 : Math.round((aciertos / total) * 100),
        peso: meta?.peso ?? 1,
      };
    },
  );

  // Orden estable por peso descendente para que la UI no baile entre renders.
  porCompetencia.sort((a, b) => b.peso - a.peso || a.nombre.localeCompare(b.nombre));

  const total = preguntas.length;
  return {
    correctas,
    total,
    puntaje: total === 0 ? 0 : Math.round((correctas / total) * 100),
    porCompetencia,
  };
}

/**
 * Recomendacion de estudio derivada de las brechas. Devuelve areas de
 * conocimiento que luego se cruzan con el catalogo de programas.
 */
export function areasRecomendadas(
  porCompetencia: ResultadoCompetencia[],
  umbral = 60,
): string[] {
  return porCompetencia
    .filter((c) => c.pct < umbral)
    .sort((a, b) => a.pct - b.pct)
    .map((c) => c.nombre);
}
