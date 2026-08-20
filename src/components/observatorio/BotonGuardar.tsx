"use client";

import { useState, useTransition } from "react";
import { alternarGuardado } from "@/lib/acciones/observatorio";
import { IconoMarcador } from "@/components/ui/Iconos";
import { cn } from "@/lib/utils";

export function BotonGuardar({
  publicacionId,
  guardadaInicial,
  className,
}: {
  publicacionId: string;
  guardadaInicial: boolean;
  className?: string;
}) {
  const [guardada, setGuardada] = useState(guardadaInicial);
  const [pendiente, iniciar] = useTransition();

  return (
    <button
      type="button"
      disabled={pendiente}
      onClick={() => {
        // Actualizacion optimista: el boton responde de inmediato.
        const siguiente = !guardada;
        setGuardada(siguiente);
        iniciar(async () => {
          const resultado = await alternarGuardado(publicacionId);
          setGuardada(resultado.guardada);
        });
      }}
      aria-pressed={guardada}
      className={cn(
        "inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors disabled:opacity-60",
        guardada
          ? "border-acento-400 bg-acento-50 text-acento-700"
          : "border-neutro-300 bg-white text-neutro-600 hover:border-neutro-400 hover:text-marca-700",
        className,
      )}
    >
      <IconoMarcador
        className="size-4"
        fill={guardada ? "currentColor" : "none"}
      />
      {guardada ? "Guardada" : "Guardar"}
    </button>
  );
}
