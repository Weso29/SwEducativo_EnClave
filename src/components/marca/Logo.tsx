import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Identidad PROVISIONAL de ENCLAVE Formacion.
 * Cuando llegue el manual de marca definitivo se sustituye unicamente este
 * archivo (y los tokens de color en globals.css). Ninguna pantalla dibuja el
 * logotipo por su cuenta.
 */

export const NOMBRE_MARCA = "ENCLAVE";
export const SUBMARCA = "Formacion";
export const DESCRIPTOR = "Formacion juridica, concursos y actualizacion profesional";

export function Marca({
  claro = false,
  conDescriptor = false,
  className,
}: {
  claro?: boolean;
  conDescriptor?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Simbolo claro={claro} />
      <span className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1.5">
          <span
            className={cn(
              "font-display text-[19px] font-bold tracking-[0.02em]",
              claro ? "text-white" : "text-marca-900",
            )}
          >
            {NOMBRE_MARCA}
          </span>
          <span
            className={cn(
              "font-display text-[19px] font-normal",
              claro ? "text-acento-300" : "text-acento-500",
            )}
          >
            {SUBMARCA}
          </span>
        </span>
        {conDescriptor ? (
          <span
            className={cn(
              "mt-1 text-[10.5px] font-medium uppercase tracking-[0.11em]",
              claro ? "text-marca-200" : "text-neutro-500",
            )}
          >
            {DESCRIPTOR}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/**
 * Simbolo: dos bloques desplazados que sugieren un enclave -- un recinto
 * dentro de otro. Geometrico y neutro, sin alusiones institucionales.
 */
export function Simbolo({
  claro = false,
  className,
}: {
  claro?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-8 shrink-0", className)}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="6"
        fill={claro ? "#ffffff" : "#17335a"}
      />
      <path
        d="M9 10.5h11M9 16h8M9 21.5h11"
        stroke={claro ? "#17335a" : "#ffffff"}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="23" cy="16" r="2.4" fill="#c8963e" />
    </svg>
  );
}

export function EnlaceMarca({
  href = "/",
  claro = false,
  className,
}: {
  href?: string;
  claro?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("shrink-0", className)} aria-label="ENCLAVE Formacion - inicio">
      <Marca claro={claro} />
    </Link>
  );
}
