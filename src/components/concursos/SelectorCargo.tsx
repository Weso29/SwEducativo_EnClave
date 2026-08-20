"use client";

import { useState } from "react";
import { BotonEnlace, Insignia, Seleccion } from "@/components/ui";
import { IconoFlechaDerecha } from "@/components/ui/Iconos";

type Cargo = {
  slug: string;
  nombre: string;
  grado: string;
  vacantes: number;
  salario: string;
  perfil: string;
  preguntas: number;
};

type Convocatoria = {
  slug: string;
  nombre: string;
  estado: string;
  fechaCierre: string;
  vacantes: number;
  cargos: Cargo[];
};

type Entidad = {
  slug: string;
  nombre: string;
  descripcion: string;
  convocatorias: Convocatoria[];
};

const TONO_ESTADO: Record<string, "exito" | "info" | "neutro"> = {
  abierta: "exito",
  inscripciones: "info",
  cerrada: "neutro",
};

const ETIQUETA_ESTADO: Record<string, string> = {
  abierta: "Convocatoria abierta",
  inscripciones: "Inscripciones",
  cerrada: "Cerrada",
};

/** Cascada Entidad -> Convocatoria -> Cargo, con vista previa del perfil. */
export function SelectorCargo({
  entidades,
  autenticado,
}: {
  entidades: Entidad[];
  autenticado: boolean;
}) {
  const [entidadSlug, setEntidadSlug] = useState(entidades[0]?.slug ?? "");
  const entidad = entidades.find((e) => e.slug === entidadSlug) ?? entidades[0];

  const [convSlug, setConvSlug] = useState(
    entidad?.convocatorias[0]?.slug ?? "",
  );
  const convocatoria =
    entidad?.convocatorias.find((c) => c.slug === convSlug) ??
    entidad?.convocatorias[0];

  const [cargoSlug, setCargoSlug] = useState(convocatoria?.cargos[0]?.slug ?? "");
  const cargo =
    convocatoria?.cargos.find((c) => c.slug === cargoSlug) ??
    convocatoria?.cargos[0];

  function cambiarEntidad(slug: string) {
    const nueva = entidades.find((e) => e.slug === slug);
    setEntidadSlug(slug);
    const primeraConv = nueva?.convocatorias[0];
    setConvSlug(primeraConv?.slug ?? "");
    setCargoSlug(primeraConv?.cargos[0]?.slug ?? "");
  }

  function cambiarConvocatoria(slug: string) {
    const nueva = entidad?.convocatorias.find((c) => c.slug === slug);
    setConvSlug(slug);
    setCargoSlug(nueva?.cargos[0]?.slug ?? "");
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-marca-900">
            Entidad
          </span>
          <Seleccion
            value={entidadSlug}
            onChange={(e) => cambiarEntidad(e.target.value)}
          >
            {entidades.map((e) => (
              <option key={e.slug} value={e.slug}>
                {e.nombre}
              </option>
            ))}
          </Seleccion>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-marca-900">
            Convocatoria
          </span>
          <Seleccion
            value={convSlug}
            onChange={(e) => cambiarConvocatoria(e.target.value)}
          >
            {entidad?.convocatorias.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.nombre}
              </option>
            ))}
          </Seleccion>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-marca-900">
            Cargo
          </span>
          <Seleccion
            value={cargoSlug}
            onChange={(e) => setCargoSlug(e.target.value)}
          >
            {convocatoria?.cargos.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.nombre}
              </option>
            ))}
          </Seleccion>
        </label>
      </div>

      {convocatoria && cargo ? (
        <div className="mt-5 rounded-lg border border-neutro-200 bg-neutro-50 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Insignia tono={TONO_ESTADO[convocatoria.estado] ?? "neutro"}>
              {ETIQUETA_ESTADO[convocatoria.estado] ?? convocatoria.estado}
            </Insignia>
            <Insignia tono="neutro">Datos de demostracion</Insignia>
          </div>

          <h3 className="mt-3 font-display text-xl font-semibold text-marca-900">
            {cargo.nombre}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-neutro-600">
            {cargo.perfil}
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-neutro-200 pt-4 sm:grid-cols-4">
            {[
              { k: "Grado", v: cargo.grado },
              { k: "Vacantes", v: String(cargo.vacantes) },
              { k: "Asignacion", v: cargo.salario },
              { k: "Cierre", v: convocatoria.fechaCierre },
            ].map((d) => (
              <div key={d.k} className="flex flex-col-reverse">
                <dt className="mt-0.5 text-xs uppercase tracking-wide text-neutro-400">
                  {d.k}
                </dt>
                <dd className="text-sm font-semibold text-marca-900">{d.v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-neutro-200 pt-4">
            {autenticado ? (
              <>
                <BotonEnlace
                  href={`/ruta-al-cargo/diagnostico/${cargo.slug}`}
                  tamano="lg"
                >
                  Iniciar diagnostico
                  <IconoFlechaDerecha className="size-[18px]" />
                </BotonEnlace>
                <BotonEnlace
                  href={`/simulacro/${cargo.slug}`}
                  variante="secundario"
                  tamano="lg"
                >
                  Realizar simulacro
                </BotonEnlace>
              </>
            ) : (
              <BotonEnlace
                href="/registro?redirigir=/ruta-al-cargo"
                tamano="lg"
              >
                Crear cuenta para iniciar
                <IconoFlechaDerecha className="size-[18px]" />
              </BotonEnlace>
            )}
            <p className="text-xs text-neutro-500">
              Banco de {cargo.preguntas} preguntas disponibles para este cargo.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
