"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Boton } from "@/components/ui";
import { IconoBuscar, IconoCerrar } from "@/components/ui/Iconos";
import { cn } from "@/lib/utils";

export function FiltrosObservatorio({
  categorias,
  etiquetas,
  total,
}: {
  categorias: string[];
  etiquetas: string[];
  total: number;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [pendiente, iniciarTransicion] = useTransition();
  const [busqueda, setBusqueda] = useState(params.get("q") ?? "");

  useEffect(() => setBusqueda(params.get("q") ?? ""), [params]);

  function aplicar(clave: string, valor: string) {
    const siguientes = new URLSearchParams(params.toString());
    if (valor && siguientes.get(clave) !== valor) siguientes.set(clave, valor);
    else siguientes.delete(clave);

    iniciarTransicion(() =>
      router.push(`/observatorio?${siguientes.toString()}`, { scroll: false }),
    );
  }

  const categoriaActiva = params.get("categoria");
  const etiquetaActiva = params.get("etiqueta");
  const hayFiltros = Boolean(
    categoriaActiva || etiquetaActiva || params.get("q") || params.get("guardadas"),
  );

  return (
    <div className="superficie p-4 sm:p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          aplicar("q", busqueda.trim());
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <IconoBuscar className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-neutro-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar en el Observatorio"
            aria-label="Buscar publicaciones"
            className="min-h-[44px] w-full rounded-md border border-neutro-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder:text-neutro-400 focus:border-marca-500"
          />
        </div>
        <Boton type="submit" disabled={pendiente}>
          Buscar
        </Boton>
      </form>

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutro-400">
          Categorias
        </p>
        <div className="tabla-scroll -mx-1 px-1 pb-1">
          <div className="flex gap-2">
            {categorias.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => aplicar("categoria", cat)}
                aria-pressed={categoriaActiva === cat}
                className={cn(
                  "inline-flex min-h-[36px] shrink-0 items-center rounded-full border px-3.5 text-xs font-medium transition-colors",
                  categoriaActiva === cat
                    ? "border-marca-700 bg-marca-700 text-white"
                    : "border-neutro-300 bg-white text-neutro-600 hover:border-neutro-400",
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {etiquetas.length > 0 ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutro-400">
            Etiquetas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {etiquetas.slice(0, 12).map((et) => (
              <button
                key={et}
                type="button"
                onClick={() => aplicar("etiqueta", et)}
                aria-pressed={etiquetaActiva === et}
                className={cn(
                  "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                  etiquetaActiva === et
                    ? "border-acento-400 bg-acento-50 text-acento-700"
                    : "border-neutro-200 bg-neutro-50 text-neutro-500 hover:border-neutro-300",
                )}
              >
                {et}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutro-200 pt-4">
        {hayFiltros ? (
          <button
            type="button"
            onClick={() => iniciarTransicion(() => router.push("/observatorio"))}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-neutro-500 hover:text-peligro-600"
          >
            <IconoCerrar className="size-3.5" />
            Limpiar filtros
          </button>
        ) : (
          <span />
        )}
        <p
          aria-live="polite"
          className={cn(
            "text-sm tabular-nums text-neutro-500 transition-opacity",
            pendiente && "opacity-40",
          )}
        >
          {total} {total === 1 ? "publicacion" : "publicaciones"}
        </p>
      </div>
    </div>
  );
}
