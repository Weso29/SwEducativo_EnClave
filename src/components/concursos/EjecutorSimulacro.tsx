"use client";

import { Cuestionario, type PreguntaVista } from "./Cuestionario";
import { enviarSimulacro } from "@/lib/acciones/concursos";

export function EjecutorSimulacro({
  cargoId,
  preguntas,
  minutos,
}: {
  cargoId: string;
  preguntas: PreguntaVista[];
  minutos: number;
}) {
  return (
    <Cuestionario
      preguntas={preguntas}
      minutos={minutos}
      titulo="Simulacro"
      etiquetaEnvio="Finalizar simulacro"
      onEnviar={async (respuestas, segundos) => {
        const resultado = await enviarSimulacro(cargoId, respuestas, segundos);
        return {
          ok: resultado.ok,
          error: resultado.error,
          destino: resultado.intentoId
            ? `/simulacro/resultado/${resultado.intentoId}`
            : undefined,
        };
      }}
    />
  );
}
