import Link from "next/link";
import { IconoFlechaIzquierda } from "@/components/ui/Iconos";

export function EncabezadoPagina({
  sobretitulo,
  titulo,
  descripcion,
  accion,
  volver,
}: {
  sobretitulo?: string;
  titulo: string;
  descripcion?: string;
  accion?: React.ReactNode;
  volver?: { href: string; etiqueta: string };
}) {
  return (
    <div className="mb-8">
      {volver ? (
        <Link
          href={volver.href}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-neutro-500 transition-colors hover:text-marca-700"
        >
          <IconoFlechaIzquierda className="size-4" />
          {volver.etiqueta}
        </Link>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {sobretitulo ? (
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-acento-500">
              {sobretitulo}
            </p>
          ) : null}
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{titulo}</h1>
          {descripcion ? (
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutro-600">
              {descripcion}
            </p>
          ) : null}
        </div>
        {/* En movil ocupa el ancho completo para que los botones puedan
            envolverse; a partir de sm vuelve a ser una columna fija. */}
        {accion ? (
          <div className="w-full sm:w-auto sm:shrink-0">{accion}</div>
        ) : null}
      </div>
    </div>
  );
}
