/**
 * IPC - Indice de Preparacion para el Concurso
 * ---------------------------------------------------------------------------
 * Modelo DETERMINISTA y deliberadamente simple para el prototipo. No pretende
 * ser un modelo psicometrico: es una formula documentada, reproducible y
 * facil de sustituir cuando ENCLAVE defina el modelo definitivo.
 *
 * IPC = round(
 *          0.55 * desempeno ponderado por competencia
 *        + 0.25 * cobertura curricular (avance en programas relacionados)
 *        + 0.20 * consistencia (regularidad y practica acumulada)
 *       )
 *
 * Todos los factores estan normalizados a 0..100, por lo que el IPC tambien
 * queda en 0..100. La funcion es pura: no toca base de datos ni fechas.
 */

export type Competencia = {
  clave: string;
  nombre: string;
  /** Peso relativo dentro del cargo. La funcion los normaliza si no suman 1. */
  peso: number;
};

export type ResultadoCompetencia = {
  clave: string;
  nombre: string;
  aciertos: number;
  total: number;
  pct: number;
  peso: number;
};

export type EntradaIPC = {
  /** Resultado por competencia del diagnostico o simulacro mas reciente. */
  competencias: ResultadoCompetencia[];
  /** Avance promedio (0..100) en los programas formativos matriculados. */
  coberturaFormativa: number;
  /** Numero de simulacros/diagnosticos completados por el aspirante. */
  intentosRealizados: number;
};

export type DetalleIPC = {
  ipc: number;
  desempeno: number;
  cobertura: number;
  consistencia: number;
  nivel: NivelIPC;
  etiqueta: string;
};

export type NivelIPC = "inicial" | "en-desarrollo" | "competitivo" | "optimo";

export const PESOS_IPC = {
  desempeno: 0.55,
  cobertura: 0.25,
  consistencia: 0.2,
} as const;

/** La consistencia satura a los 5 intentos: mas practica no infla el indice. */
export const INTENTOS_PARA_CONSISTENCIA_PLENA = 5;

function acotar(valor: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, valor));
}

/** Desempeno global 0..100 ponderado por el peso de cada competencia. */
export function calcularDesempenoPonderado(
  competencias: ResultadoCompetencia[],
): number {
  if (competencias.length === 0) return 0;

  const pesoTotal = competencias.reduce((suma, c) => suma + (c.peso || 0), 0);
  // Sin pesos utiles se cae a promedio simple para no dividir por cero.
  if (pesoTotal <= 0) {
    const media =
      competencias.reduce((suma, c) => suma + c.pct, 0) / competencias.length;
    return acotar(media);
  }

  const ponderado = competencias.reduce(
    (suma, c) => suma + c.pct * (c.peso / pesoTotal),
    0,
  );
  return acotar(ponderado);
}

export function calcularIPC(entrada: EntradaIPC): DetalleIPC {
  const desempeno = calcularDesempenoPonderado(entrada.competencias);
  const cobertura = acotar(entrada.coberturaFormativa);
  const consistencia = acotar(
    (Math.min(entrada.intentosRealizados, INTENTOS_PARA_CONSISTENCIA_PLENA) /
      INTENTOS_PARA_CONSISTENCIA_PLENA) *
      100,
  );

  const ipc = Math.round(
    PESOS_IPC.desempeno * desempeno +
      PESOS_IPC.cobertura * cobertura +
      PESOS_IPC.consistencia * consistencia,
  );

  return {
    ipc: acotar(ipc),
    desempeno: Math.round(desempeno),
    cobertura: Math.round(cobertura),
    consistencia: Math.round(consistencia),
    ...clasificarIPC(acotar(ipc)),
  };
}

export function clasificarIPC(ipc: number): { nivel: NivelIPC; etiqueta: string } {
  if (ipc >= 80) return { nivel: "optimo", etiqueta: "Optimo" };
  if (ipc >= 65) return { nivel: "competitivo", etiqueta: "Competitivo" };
  if (ipc >= 45) return { nivel: "en-desarrollo", etiqueta: "En desarrollo" };
  return { nivel: "inicial", etiqueta: "Inicial" };
}

/** Lectura breve del indice para mostrar bajo el numero. */
export function interpretacionIPC(ipc: number): string {
  const { nivel } = clasificarIPC(ipc);
  switch (nivel) {
    case "optimo":
      return "Su preparacion esta alineada con el perfil del cargo. Mantenga la practica y cierre las brechas puntuales.";
    case "competitivo":
      return "Tiene una base solida. Concentre el estudio en las competencias con menor desempeno para asegurar el puntaje.";
    case "en-desarrollo":
      return "Avanza en la direccion correcta. Priorice la ruta sugerida y aumente la frecuencia de simulacros.";
    default:
      return "Punto de partida identificado. Siga la ruta recomendada desde el primer modulo y repita el diagnostico en dos semanas.";
  }
}

/** Umbral bajo el cual una competencia se reporta como brecha. */
export const UMBRAL_BRECHA = 60;
/** Umbral desde el cual una competencia se reporta como fortaleza. */
export const UMBRAL_FORTALEZA = 75;

export function separarFortalezasYBrechas(
  competencias: ResultadoCompetencia[],
): { fortalezas: ResultadoCompetencia[]; brechas: ResultadoCompetencia[] } {
  const fortalezas = competencias
    .filter((c) => c.pct >= UMBRAL_FORTALEZA)
    .sort((a, b) => b.pct - a.pct);

  const brechas = competencias
    .filter((c) => c.pct < UMBRAL_BRECHA)
    .sort((a, b) => a.pct - b.pct);

  // Si el desempeno es uniforme, se reporta el mejor y el peor para que la
  // pantalla de resultados nunca quede vacia.
  if (fortalezas.length === 0 && competencias.length > 0) {
    fortalezas.push([...competencias].sort((a, b) => b.pct - a.pct)[0]);
  }
  if (brechas.length === 0 && competencias.length > 1) {
    brechas.push([...competencias].sort((a, b) => a.pct - b.pct)[0]);
  }

  return { fortalezas, brechas };
}
