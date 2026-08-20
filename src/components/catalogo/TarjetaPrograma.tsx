import Link from "next/link";
import { Insignia } from "@/components/ui";
import { IconoReloj, IconoUsuario } from "@/components/ui/Iconos";
import { cn, formatoCOP } from "@/lib/utils";

export type ProgramaTarjeta = {
  slug: string;
  titulo: string;
  resumen: string;
  tipo: string;
  area: string;
  nivel: string;
  modalidad: string;
  intensidad: number;
  precioCOP: number;
  gratuito: boolean;
  imagenTono: string;
  imagenUrl?: string | null;
  experto: { nombre: string };
};

export const ETIQUETA_TIPO: Record<string, string> = {
  curso: "Curso",
  diplomado: "Diplomado",
  masterclass: "Masterclass",
  ruta: "Ruta de formacion",
  concurso: "Preparacion para concurso",
};

const TONOS_PORTADA: Record<string, string> = {
  marca: "bg-marca-800 text-marca-100",
  acento: "bg-acento-700 text-acento-100",
  exito: "bg-exito-700 text-exito-100",
  info: "bg-marca-600 text-marca-100",
};

/**
 * Portada sin imagen: bandas diagonales tenues sobre color solido. Evita
 * depender de fotografia de archivo y mantiene la tarjeta legible en movil.
 */
function Portada({ tono, tipo, area, imagenUrl }: { tono: string; tipo: string; area: string; imagenUrl?: string | null }) {
  return (
    <div
      className={cn(
        "relative flex h-32 items-end overflow-hidden rounded-t-lg px-5 pb-4",
        TONOS_PORTADA[tono] ?? TONOS_PORTADA.marca,
      )}
    >
      {imagenUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagenUrl} alt="" className="absolute inset-0 size-full object-cover" />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 84% 20%, #fff 0 2px, transparent 3px), repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 16px)",
        }}
      />
      {imagenUrl ? <div className="absolute inset-0 bg-marca-950/55" /> : null}
      <div className="relative flex w-full items-end justify-between gap-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.13em]">{ETIQUETA_TIPO[tipo] ?? tipo}</span>
        <span className="max-w-[45%] text-right text-[10px] font-medium uppercase tracking-[0.09em] opacity-75">{area}</span>
      </div>
    </div>
  );
}

export function TarjetaPrograma({ programa }: { programa: ProgramaTarjeta }) {
  return (
    // `relative` es obligatorio: el enlace del titulo se estira con
    // `after:absolute after:inset-0` y sin un ancestro posicionado ese overlay
    // se resuelve contra el viewport, tapando el resto de la pagina.
    <article className="superficie group relative flex h-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-[var(--shadow-elevada)]">
      <Portada tono={programa.imagenTono} tipo={programa.tipo} area={programa.area} imagenUrl={programa.imagenUrl} />

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          <Insignia tono="marca">{programa.area}</Insignia>
          <Insignia>{programa.nivel}</Insignia>
        </div>

        <h3 className="font-display text-[17px] font-semibold leading-snug text-marca-900">
          <Link
            href={`/programas/${programa.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {programa.titulo}
          </Link>
        </h3>

        <p className="lineas-3 mt-2 text-sm leading-relaxed text-neutro-600">
          {programa.resumen}
        </p>

        <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutro-500">
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Experto</dt>
            <IconoUsuario className="size-4 text-neutro-400" />
            <dd className="truncate">{programa.experto.nombre}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Intensidad</dt>
            <IconoReloj className="size-4 text-neutro-400" />
            <dd>{programa.intensidad} horas</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-neutro-200 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-neutro-400">
              {programa.modalidad}
            </p>
            <p
              className={cn(
                "mt-0.5 font-semibold tabular-nums",
                programa.gratuito ? "text-exito-600" : "text-marca-900",
              )}
            >
              {programa.gratuito ? "Gratuito" : formatoCOP(programa.precioCOP)}
            </p>
          </div>
          <span className="relative z-10 text-sm font-medium text-marca-600 transition-colors group-hover:text-marca-800">
            Ver ficha
          </span>
        </div>
      </div>
    </article>
  );
}
