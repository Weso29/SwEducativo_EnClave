"use client";

import { Cuestionario, type PreguntaVista } from "./Cuestionario";
import { enviarDiagnostico } from "@/lib/acciones/concursos";

export function EjecutorDiagnostico({
  cargoId,
  preguntas,
}: {
  cargoId: string;
  preguntas: PreguntaVista[];
}) {
  return (
    <Cuestionario
      preguntas={preguntas}
      titulo="Diagnostico"
      etiquetaEnvio="Finalizar diagnostico"
      onEnviar={async (respuestas) => {
        const resultado = await enviarDiagnostico(cargoId, respuestas);
        return {
          ok: resultado.ok,
          error: resultado.error,
          destino: resultado.intentoId
            ? `/ruta-al-cargo/resultado/${resultado.intentoId}`
            : undefined,
        };
      }}
    />
  );
}
