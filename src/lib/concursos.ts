import type { Competencia } from "@/lib/ipc";

/**
 * Parametros de presentacion de diagnosticos y simulacros.
 * Se mantienen aqui, en la aplicacion, y no en el seed: definen como se
 * presenta la prueba, no que datos existen.
 */

/** Preguntas que se presentan en el diagnostico. */
export const PREGUNTAS_DIAGNOSTICO = 12;

/** Preguntas que se presentan en el simulacro. */
export const PREGUNTAS_SIMULACRO = 15;

/** Duracion del simulacro en minutos. */
export const MINUTOS_SIMULACRO = 20;

type ConCompetencia = { competencia: string };

/**
 * Selecciona `cantidad` preguntas cubriendo TODAS las competencias del cargo.
 *
 * Tomar las primeras N en orden de insercion dejaba fuera las competencias
 * sembradas al final, y el resultado por competencia salia incompleto. Aqui se
 * reparte por rondas: en cada vuelta se toma una pregunta de cada competencia,
 * empezando por la de mayor peso. El reparto es determinista, de modo que el
 * mismo cargo produce siempre la misma prueba.
 */
export function seleccionarPreguntas<T extends ConCompetencia>(
  preguntas: T[],
  competencias: Competencia[],
  cantidad: number,
): T[] {
  if (preguntas.length <= cantidad) return preguntas;

  const porCompetencia = new Map<string, T[]>();
  for (const pregunta of preguntas) {
    const grupo = porCompetencia.get(pregunta.competencia) ?? [];
    grupo.push(pregunta);
    porCompetencia.set(pregunta.competencia, grupo);
  }

  // Orden de reparto: primero las competencias de mayor peso en el cargo. Las
  // que no aparecen en el perfil van al final, en orden alfabetico estable.
  const peso = new Map(competencias.map((c) => [c.clave, c.peso]));
  const claves = [...porCompetencia.keys()].sort((a, b) => {
    const diferencia = (peso.get(b) ?? 0) - (peso.get(a) ?? 0);
    return diferencia !== 0 ? diferencia : a.localeCompare(b);
  });

  const seleccion: T[] = [];
  let ronda = 0;

  while (seleccion.length < cantidad) {
    let anadidaEnLaRonda = false;

    for (const clave of claves) {
      if (seleccion.length >= cantidad) break;
      const grupo = porCompetencia.get(clave);
      const pregunta = grupo?.[ronda];
      if (pregunta) {
        seleccion.push(pregunta);
        anadidaEnLaRonda = true;
      }
    }

    // Ninguna competencia tenia preguntas en esta ronda: no queda material.
    if (!anadidaEnLaRonda) break;
    ronda++;
  }

  return seleccion;
}
