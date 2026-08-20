import Link from "next/link";
import { Insignia } from "@/components/ui";
import { formatoFechaCorta } from "@/lib/utils";

export type PublicacionTarjeta = {
  slug: string;
  titulo: string;
  resumen: string;
  categoria: string;
  publicadoEn: Date;
  esDemo: boolean;
};

const TONO_CATEGORIA: Record<
  string,
  "marca" | "acento" | "exito" | "info" | "neutro"
> = {
  Jurisprudencia: "marca",
  Normativa: "info",
  Doctrina: "neutro",
  LegalTech: "exito",
  Concursos: "acento",
};

export function TarjetaPublicacion({
  publicacion,
  compacta = false,
}: {
  publicacion: PublicacionTarjeta;
  compacta?: boolean;
}) {
  return (
    <article className="superficie group relative flex h-full flex-col p-5 transition-shadow duration-200 hover:shadow-[var(--shadow-elevada)]">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Insignia tono={TONO_CATEGORIA[publicacion.categoria] ?? "neutro"}>
          {publicacion.categoria}
        </Insignia>
        <time
          dateTime={publicacion.publicadoEn.toISOString()}
          className="text-xs text-neutro-500"
        >
          {formatoFechaCorta(publicacion.publicadoEn)}
        </time>
      </div>

      <h3 className="font-display text-[17px] font-semibold leading-snug text-marca-900">
        <Link
          href={`/observatorio/${publicacion.slug}`}
          className="after:absolute after:inset-0 after:content-['']"
        >
          {publicacion.titulo}
        </Link>
      </h3>

      {!compacta ? (
        <p className="lineas-3 mt-2 text-sm leading-relaxed text-neutro-600">
          {publicacion.resumen}
        </p>
      ) : null}

      {publicacion.esDemo ? (
        <p className="mt-4 pt-3 border-t border-neutro-200 text-[11px] uppercase tracking-wide text-neutro-400">
          Contenido de demostracion
        </p>
      ) : null}
    </article>
  );
}
