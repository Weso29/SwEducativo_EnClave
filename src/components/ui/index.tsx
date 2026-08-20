import Link from "next/link";
import { cn } from "@/lib/utils";
import { IconoAlerta, IconoCheckCirculo } from "./Iconos";

/* ========================================================================== */
/* Boton                                                                       */
/* ========================================================================== */

type VarianteBoton = "primario" | "secundario" | "contorno" | "fantasma" | "acento";
type TamanoBoton = "sm" | "md" | "lg";

const VARIANTES: Record<VarianteBoton, string> = {
  primario:
    "bg-marca-700 text-white hover:bg-marca-800 active:bg-marca-900 border border-transparent",
  secundario:
    "bg-white text-marca-800 border border-neutro-300 hover:bg-neutro-50 hover:border-neutro-400",
  contorno:
    "bg-transparent text-white border border-white/35 hover:bg-white/10 hover:border-white/60",
  fantasma:
    "bg-transparent text-marca-700 border border-transparent hover:bg-marca-50",
  acento:
    "bg-acento-400 text-marca-950 border border-transparent hover:bg-acento-300 active:bg-acento-500 font-semibold",
};

const TAMANOS: Record<TamanoBoton, string> = {
  // min-h de 44px en md/lg: objetivo tactil comodo en movil.
  sm: "text-sm px-3 py-1.5 gap-1.5 min-h-[36px]",
  md: "text-sm px-4 py-2.5 gap-2 min-h-[44px]",
  lg: "text-base px-6 py-3 gap-2 min-h-[48px]",
};

const BASE_BOTON =
  "inline-flex items-center justify-center rounded-md font-medium transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none select-none";

export function Boton({
  variante = "primario",
  tamano = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBoton;
  tamano?: TamanoBoton;
}) {
  return (
    <button
      className={cn(BASE_BOTON, VARIANTES[variante], TAMANOS[tamano], className)}
      {...props}
    />
  );
}

export function BotonEnlace({
  variante = "primario",
  tamano = "md",
  className,
  ...props
}: React.ComponentProps<typeof Link> & {
  variante?: VarianteBoton;
  tamano?: TamanoBoton;
}) {
  return (
    <Link
      className={cn(BASE_BOTON, VARIANTES[variante], TAMANOS[tamano], className)}
      {...props}
    />
  );
}

/* ========================================================================== */
/* Insignia                                                                    */
/* ========================================================================== */

type TonoInsignia =
  | "neutro"
  | "marca"
  | "acento"
  | "exito"
  | "alerta"
  | "peligro"
  | "info"
  | "oscuro";

const TONOS: Record<TonoInsignia, string> = {
  neutro: "bg-neutro-100 text-neutro-700 border-neutro-200",
  marca: "bg-marca-50 text-marca-700 border-marca-100",
  acento: "bg-acento-50 text-acento-700 border-acento-100",
  exito: "bg-exito-50 text-exito-700 border-exito-100",
  alerta: "bg-alerta-50 text-alerta-600 border-alerta-100",
  peligro: "bg-peligro-50 text-peligro-600 border-peligro-100",
  info: "bg-info-50 text-info-600 border-info-100",
  oscuro: "bg-white/10 text-white border-white/20",
};

export function Insignia({
  tono = "neutro",
  className,
  children,
}: {
  tono?: TonoInsignia;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONOS[tono],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ========================================================================== */
/* Tarjeta                                                                     */
/* ========================================================================== */

export function Tarjeta({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("superficie", className)} {...props}>
      {children}
    </div>
  );
}

export function TarjetaCabecera({
  titulo,
  descripcion,
  accion,
  className,
}: {
  titulo: React.ReactNode;
  descripcion?: React.ReactNode;
  accion?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 border-b border-neutro-200 px-5 py-4",
        className,
      )}
    >
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-marca-900">{titulo}</h2>
        {descripcion ? (
          <p className="mt-0.5 text-sm text-neutro-500">{descripcion}</p>
        ) : null}
      </div>
      {accion ? <div className="w-full sm:w-auto sm:shrink-0">{accion}</div> : null}
    </div>
  );
}

/* ========================================================================== */
/* Progreso                                                                    */
/* ========================================================================== */

export function BarraProgreso({
  valor,
  etiqueta,
  tono = "marca",
  mostrarValor = true,
  className,
}: {
  valor: number;
  etiqueta?: string;
  tono?: "marca" | "exito" | "acento";
  mostrarValor?: boolean;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(valor)));
  const colores = {
    marca: "bg-marca-600",
    exito: "bg-exito-500",
    acento: "bg-acento-400",
  } as const;

  return (
    <div className={className}>
      {(etiqueta || mostrarValor) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          {etiqueta ? (
            <span className="text-xs font-medium text-neutro-600">{etiqueta}</span>
          ) : (
            <span />
          )}
          {mostrarValor ? (
            <span className="text-xs font-semibold tabular-nums text-marca-800">
              {pct}%
            </span>
          ) : null}
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-neutro-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={etiqueta ?? "Progreso"}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500", colores[tono])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Campos de formulario                                                        */
/* ========================================================================== */

export function Campo({
  etiqueta,
  ayuda,
  error,
  children,
  requerido,
  htmlFor,
}: {
  etiqueta: string;
  ayuda?: string;
  error?: string;
  children: React.ReactNode;
  requerido?: boolean;
  htmlFor?: string;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-sm font-medium text-marca-900"
      >
        {etiqueta}
        {requerido ? <span className="ml-0.5 text-peligro-500">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-peligro-600">{error}</p>
      ) : ayuda ? (
        <p className="mt-1.5 text-xs text-neutro-500">{ayuda}</p>
      ) : null}
    </div>
  );
}

const BASE_ENTRADA =
  "w-full rounded-md border border-neutro-300 bg-white px-3 py-2.5 text-sm text-tinta placeholder:text-neutro-400 transition-colors focus:border-marca-500 disabled:bg-neutro-100 min-h-[44px]";

export function Entrada({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(BASE_ENTRADA, className)} {...props} />;
}

export function AreaTexto({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={cn(BASE_ENTRADA, "min-h-24 resize-y", className)} {...props} />
  );
}

export function Seleccion({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(BASE_ENTRADA, "cursor-pointer appearance-none bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9", className)}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7688' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
      {...props}
    />
  );
}

/* ========================================================================== */
/* Avisos y estados                                                            */
/* ========================================================================== */

export function Aviso({
  tono = "info",
  titulo,
  children,
  className,
}: {
  tono?: "info" | "exito" | "alerta" | "peligro";
  titulo?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const estilos = {
    info: "bg-info-50 border-info-100 text-info-600",
    exito: "bg-exito-50 border-exito-100 text-exito-700",
    alerta: "bg-alerta-50 border-alerta-100 text-alerta-600",
    peligro: "bg-peligro-50 border-peligro-100 text-peligro-600",
  } as const;

  const Icono = tono === "exito" ? IconoCheckCirculo : IconoAlerta;

  return (
    <div
      className={cn("flex gap-3 rounded-lg border px-4 py-3", estilos[tono], className)}
      role={tono === "peligro" ? "alert" : "status"}
    >
      <Icono className="mt-0.5 size-[18px] shrink-0" />
      <div className="min-w-0 text-sm">
        {titulo ? <p className="font-semibold">{titulo}</p> : null}
        {children ? <div className={titulo ? "mt-0.5" : ""}>{children}</div> : null}
      </div>
    </div>
  );
}

export function EstadoVacio({
  icono,
  titulo,
  descripcion,
  accion,
  className,
}: {
  icono?: React.ReactNode;
  titulo: string;
  descripcion?: string;
  accion?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-neutro-300 bg-white px-6 py-14 text-center",
        className,
      )}
    >
      {icono ? (
        <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-neutro-100 text-neutro-400">
          {icono}
        </div>
      ) : null}
      <p className="font-semibold text-marca-900">{titulo}</p>
      {descripcion ? (
        <p className="mx-auto mt-1 max-w-sm text-sm text-neutro-500">{descripcion}</p>
      ) : null}
      {accion ? <div className="mt-5">{accion}</div> : null}
    </div>
  );
}

/* ========================================================================== */
/* Titular de seccion                                                          */
/* ========================================================================== */

export function TitularSeccion({
  sobretitulo,
  titulo,
  descripcion,
  accion,
  className,
  claro = false,
}: {
  sobretitulo?: string;
  titulo: string;
  descripcion?: string;
  accion?: React.ReactNode;
  className?: string;
  claro?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-4",
        className,
      )}
    >
      <div className="max-w-2xl">
        {sobretitulo ? (
          <p
            className={cn(
              "mb-2 text-xs font-semibold uppercase tracking-[0.14em]",
              claro ? "text-acento-300" : "text-acento-500",
            )}
          >
            {sobretitulo}
          </p>
        ) : null}
        <h2
          className={cn(
            "text-2xl sm:text-3xl font-semibold",
            claro && "text-white",
          )}
        >
          {titulo}
        </h2>
        {descripcion ? (
          <p
            className={cn(
              "mt-2 text-[15px] leading-relaxed",
              claro ? "text-marca-100" : "text-neutro-600",
            )}
          >
            {descripcion}
          </p>
        ) : null}
      </div>
      {accion ? <div className="w-full sm:w-auto sm:shrink-0">{accion}</div> : null}
    </div>
  );
}

/* ========================================================================== */
/* Avatar                                                                      */
/* ========================================================================== */

export function Avatar({
  iniciales,
  tono = "marca",
  tamano = "md",
  className,
}: {
  iniciales: string;
  tono?: "marca" | "acento" | "exito" | "info";
  tamano?: "sm" | "md" | "lg";
  className?: string;
}) {
  const tonos = {
    marca: "bg-marca-100 text-marca-700",
    acento: "bg-acento-100 text-acento-700",
    exito: "bg-exito-100 text-exito-700",
    info: "bg-info-100 text-info-600",
  } as const;

  const tamanos = {
    sm: "size-8 text-xs",
    md: "size-10 text-sm",
    lg: "size-14 text-base",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        tonos[tono],
        tamanos[tamano],
        className,
      )}
      aria-hidden="true"
    >
      {iniciales}
    </span>
  );
}
