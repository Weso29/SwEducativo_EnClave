import { clasificarIPC, type NivelIPC } from "@/lib/ipc";
import { cn } from "@/lib/utils";

const COLOR_NIVEL: Record<NivelIPC, string> = {
  inicial: "var(--color-peligro-500)",
  "en-desarrollo": "var(--color-alerta-500)",
  competitivo: "var(--color-info-500)",
  optimo: "var(--color-exito-500)",
};

const CLASE_TEXTO: Record<NivelIPC, string> = {
  inicial: "text-peligro-600",
  "en-desarrollo": "text-alerta-600",
  competitivo: "text-info-600",
  optimo: "text-exito-700",
};

/**
 * Anillo de progreso del IPC. SVG puro: sin librerias de graficos y legible
 * desde 360px de ancho.
 */
export function MedidorIPC({
  valor,
  tamano = 160,
  className,
}: {
  valor: number;
  tamano?: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, valor));
  const { nivel, etiqueta } = clasificarIPC(pct);

  const grosor = tamano < 120 ? 8 : 12;
  const radio = (tamano - grosor) / 2;
  const circunferencia = 2 * Math.PI * radio;
  const avance = (pct / 100) * circunferencia;

  return (
    <div className={cn("inline-flex flex-col items-center", className)}>
      <div className="relative" style={{ width: tamano, height: tamano }}>
        <svg
          width={tamano}
          height={tamano}
          viewBox={`0 0 ${tamano} ${tamano}`}
          role="img"
          aria-label={`Indice de preparacion: ${pct} de 100, nivel ${etiqueta}`}
        >
          <circle
            cx={tamano / 2}
            cy={tamano / 2}
            r={radio}
            fill="none"
            stroke="var(--color-neutro-200)"
            strokeWidth={grosor}
          />
          <circle
            cx={tamano / 2}
            cy={tamano / 2}
            r={radio}
            fill="none"
            stroke={COLOR_NIVEL[nivel]}
            strokeWidth={grosor}
            strokeLinecap="round"
            strokeDasharray={`${avance} ${circunferencia}`}
            transform={`rotate(-90 ${tamano / 2} ${tamano / 2})`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-display font-bold tabular-nums text-marca-900"
            style={{ fontSize: tamano * 0.28 }}
          >
            {pct}
          </span>
          <span
            className="font-medium uppercase tracking-wide text-neutro-400"
            style={{ fontSize: Math.max(9, tamano * 0.075) }}
          >
            IPC
          </span>
        </div>
      </div>

      <span className={cn("mt-2 text-sm font-semibold", CLASE_TEXTO[nivel])}>
        {etiqueta}
      </span>
    </div>
  );
}

/** Barra horizontal por competencia, usada en resultados y en el panel. */
export function BarraCompetencia({
  nombre,
  pct,
  aciertos,
  total,
  peso,
}: {
  nombre: string;
  pct: number;
  aciertos?: number;
  total?: number;
  peso?: number;
}) {
  const tono =
    pct >= 75
      ? "bg-exito-500"
      : pct >= 60
        ? "bg-info-500"
        : pct >= 40
          ? "bg-alerta-500"
          : "bg-peligro-500";

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span className="text-sm font-medium text-marca-800">{nombre}</span>
        <span className="text-xs tabular-nums text-neutro-500">
          {aciertos !== undefined && total !== undefined
            ? `${aciertos}/${total} - `
            : ""}
          <span className="font-semibold text-marca-800">{pct}%</span>
          {peso !== undefined ? (
            <span className="ml-1.5 text-neutro-400">
              (peso {Math.round(peso * 100)}%)
            </span>
          ) : null}
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-neutro-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={nombre}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500", tono)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
