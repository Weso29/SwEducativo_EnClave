"use client";

import { useEffect } from "react";
import { Boton, BotonEnlace } from "@/components/ui";
import { IconoAlerta } from "@/components/ui/Iconos";

export default function ErrorGlobal({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log visible en la consola del servidor de desarrollo.
    console.error("[enclave] error no controlado:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutro-50 px-5 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-full bg-peligro-50 text-peligro-500">
        <IconoAlerta className="size-7" />
      </span>

      <h1 className="mt-5 font-display text-2xl font-bold sm:text-3xl">
        Algo no funciono como esperabamos
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-neutro-600">
        Se produjo un error al preparar esta pantalla. Puede reintentar o volver
        al inicio.
      </p>

      {error.digest ? (
        <p className="mt-3 font-mono text-xs text-neutro-400">
          Referencia: {error.digest}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Boton onClick={reset} tamano="lg">
          Reintentar
        </Boton>
        <BotonEnlace href="/" variante="secundario" tamano="lg">
          Volver al inicio
        </BotonEnlace>
      </div>
    </div>
  );
}
