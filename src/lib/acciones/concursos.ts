"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { calificar, type RespuestaUsuario } from "@/lib/evaluacion";
import { calcularIPC, type Competencia } from "@/lib/ipc";
import { parseJSON } from "@/lib/utils";

/**
 * Cobertura formativa: avance promedio del usuario en los programas en los que
 * esta matriculado. Es uno de los tres factores del IPC.
 */
async function coberturaFormativa(userId: string): Promise<number> {
  const matriculas = await db.matricula.findMany({
    where: { userId },
    select: { progresoPct: true },
  });
  if (matriculas.length === 0) return 0;
  const suma = matriculas.reduce((s, m) => s + m.progresoPct, 0);
  return Math.round(suma / matriculas.length);
}

export type ResultadoEnvioDiagnostico = {
  ok: boolean;
  intentoId?: string;
  error?: string;
};

export async function enviarDiagnostico(
  cargoId: string,
  respuestas: RespuestaUsuario[],
): Promise<ResultadoEnvioDiagnostico> {
  const usuario = await requerirUsuario();

  const cargo = await db.cargo.findUnique({
    where: { id: cargoId },
    include: { preguntas: { where: { activa: true } } },
  });
  if (!cargo) return { ok: false, error: "El cargo no existe." };

  const competencias = parseJSON<Competencia[]>(cargo.competencias, []);

  // Se califican solo las preguntas efectivamente presentadas.
  const idsPresentados = new Set(respuestas.map((r) => r.preguntaId));
  const preguntas = cargo.preguntas
    .filter((p) => idsPresentados.has(p.id))
    .map((p) => ({
      id: p.id,
      competencia: p.competencia,
      respuesta: p.respuesta,
    }));

  if (preguntas.length === 0) {
    return { ok: false, error: "No se recibieron respuestas validas." };
  }

  const resultado = calificar(preguntas, respuestas, competencias);

  const intentosPrevios = await db.intentoDiagnostico.count({
    where: { userId: usuario.id },
  });

  const detalle = calcularIPC({
    competencias: resultado.porCompetencia,
    coberturaFormativa: await coberturaFormativa(usuario.id),
    intentosRealizados: intentosPrevios + 1,
  });

  const intento = await db.intentoDiagnostico.create({
    data: {
      userId: usuario.id,
      cargoId,
      respuestas: JSON.stringify(respuestas),
      puntaje: resultado.puntaje,
      ipc: detalle.ipc,
      porCompetencia: JSON.stringify(resultado.porCompetencia),
    },
  });

  revalidatePath("/panel");
  revalidatePath("/ruta-al-cargo");

  return { ok: true, intentoId: intento.id };
}

export type ResultadoEnvioSimulacro = {
  ok: boolean;
  intentoId?: string;
  error?: string;
};

export async function enviarSimulacro(
  cargoId: string,
  respuestas: RespuestaUsuario[],
  segundosUsados: number,
): Promise<ResultadoEnvioSimulacro> {
  const usuario = await requerirUsuario();

  const cargo = await db.cargo.findUnique({
    where: { id: cargoId },
    include: { preguntas: { where: { activa: true } } },
  });
  if (!cargo) return { ok: false, error: "El cargo no existe." };

  const competencias = parseJSON<Competencia[]>(cargo.competencias, []);

  const idsPresentados = new Set(respuestas.map((r) => r.preguntaId));
  const preguntas = cargo.preguntas
    .filter((p) => idsPresentados.has(p.id))
    .map((p) => ({
      id: p.id,
      competencia: p.competencia,
      respuesta: p.respuesta,
    }));

  if (preguntas.length === 0) {
    return { ok: false, error: "No se recibieron respuestas validas." };
  }

  const resultado = calificar(preguntas, respuestas, competencias);

  const intento = await db.intentoSimulacro.create({
    data: {
      userId: usuario.id,
      cargoId,
      respuestas: JSON.stringify(respuestas),
      puntaje: resultado.puntaje,
      correctas: resultado.correctas,
      total: resultado.total,
      segundosUsados,
      porCompetencia: JSON.stringify(resultado.porCompetencia),
    },
  });

  revalidatePath("/panel");
  revalidatePath("/simulacro");

  return { ok: true, intentoId: intento.id };
}
