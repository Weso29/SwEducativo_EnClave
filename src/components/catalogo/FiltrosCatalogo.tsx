"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Boton, Seleccion } from "@/components/ui";
import { IconoBuscar, IconoCerrar } from "@/components/ui/Iconos";
import { ETIQUETA_TIPO } from "./TarjetaPrograma";

export function FiltrosCatalogo({
  areas,
  niveles,
  modalidades,
  total,
}: {
  areas: string[];
  niveles: string[];
  modalidades: string[];
  total: number;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [pendiente, iniciarTransicion] = useTransition();
  const [busqueda, setBusqueda] = useState(params.get("q") ?? "");

  // Mantiene el campo sincronizado cuando se limpian los filtros desde fuera.
  useEffect(() => {
    setBusqueda(params.get("q") ?? "");
  }, [params]);

  function aplicar(clave: string, valor: string) {
    const siguientes = new URLSearchParams(params.toString());
    if (valor) siguientes.set(clave, valor);
    else siguientes.delete(clave);

    iniciarTransicion(() => {
      router.push(`/programas?${siguientes.toString()}`, { scroll: false });
    });
  }

  function enviarBusqueda(e: React.FormEvent) {
    e.preventDefault();
    aplicar("q", busqueda.trim());
  }

  const filtrosActivos = ["tipo", "area", "nivel", "modalidad", "precio", "q"].filter(
    (c) => params.get(c),
  );

  return (
    <div className="superficie p-4 sm:p-5">
      <form onSubmit={enviarBusqueda} className="flex gap-2">
        <div className="relative flex-1">
          <IconoBuscar className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-neutro-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por titulo, area o experto"
            aria-label="Buscar programas"
            className="min-h-[44px] w-full rounded-md border border-neutro-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder:text-neutro-400 focus:border-marca-500"
          />
        </div>
        <Boton type="submit" disabled={pendiente}>
          Buscar
        </Boton>
      </form>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Seleccion
          aria-label="Filtrar por tipo"
          value={params.get("tipo") ?? ""}
          onChange={(e) => aplicar("tipo", e.target.value)}
        >
          <option value="">Todos los tipos</option>
          {Object.entries(ETIQUETA_TIPO).map(([valor, etiqueta]) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </Seleccion>

        <Seleccion
          aria-label="Filtrar por area"
          value={params.get("area") ?? ""}
          onChange={(e) => aplicar("area", e.target.value)}
        >
          <option value="">Todas las areas</option>
          {areas.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </Seleccion>

        <Seleccion
          aria-label="Filtrar por nivel"
          value={params.get("nivel") ?? ""}
          onChange={(e) => aplicar("nivel", e.target.value)}
        >
          <option value="">Todos los niveles</option>
          {niveles.map((nivel) => (
            <option key={nivel} value={nivel}>
              {nivel}
            </option>
          ))}
        </Seleccion>

        <Seleccion
          aria-label="Filtrar por modalidad"
          value={params.get("modalidad") ?? ""}
          onChange={(e) => aplicar("modalidad", e.target.value)}
        >
          <option value="">Todas las modalidades</option>
          {modalidades.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Seleccion>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutro-200 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => aplicar("precio", params.get("precio") === "gratis" ? "" : "gratis")}
            className={`inline-flex min-h-[36px] items-center rounded-full border px-3 text-xs font-medium transition-colors ${
              params.get("precio") === "gratis"
                ? "border-exito-500 bg-exito-50 text-exito-700"
                : "border-neutro-300 bg-white text-neutro-600 hover:border-neutro-400"
            }`}
          >
            Solo gratuitos
          </button>

          {filtrosActivos.length > 0 ? (
            <button
              type="button"
              onClick={() => iniciarTransicion(() => router.push("/programas"))}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-medium text-neutro-500 hover:text-peligro-600"
            >
              <IconoCerrar className="size-3.5" />
              Limpiar filtros
            </button>
          ) : null}
        </div>

        <p
          aria-live="polite"
          className={`text-sm tabular-nums transition-opacity ${pendiente ? "opacity-40" : "text-neutro-500"}`}
        >
          {total} {total === 1 ? "programa" : "programas"}
        </p>
      </div>
    </div>
  );
}
