import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const NOMBRE_MARCA = "ENCLAVE";
export const SUBMARCA = "Formación";
export const DESCRIPTOR = "Formación jurídica y preparación profesional";

/**
 * Tratamiento de producto construido con el logo público oficial de ENCLAVE.
 * La denominación “Formación” permanece fuera del arte para no modificarlo.
 */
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
      <Image
        src={claro ? "/marca/enclave-logo-blanco.png" : "/marca/enclave-logo.png"}
        alt="ENCLAVE Asesorías y servicios"
        width={190}
        height={61}
        className="h-auto w-[126px] object-contain sm:w-[136px]"
        priority
      />
      <span className={cn("h-8 w-px shrink-0", claro ? "bg-white/25" : "bg-neutro-300")} aria-hidden="true" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[15px] tracking-[0.02em]", claro ? "text-white" : "text-marca-800")}>{SUBMARCA}</span>
        {conDescriptor ? <span className={cn("mt-1 max-w-32 text-[9px] font-medium uppercase leading-tight tracking-[0.09em]", claro ? "text-marca-200" : "text-neutro-500")}>{DESCRIPTOR}</span> : null}
      </span>
    </span>
  );
}

export function Simbolo({ className }: { claro?: boolean; className?: string }) {
  return (
    <Image
      src="/marca/enclave-isotipo.png"
      alt=""
      width={188}
      height={91}
      className={cn("h-auto w-16 object-contain", className)}
      aria-hidden="true"
    />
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
    <Link href={href} className={cn("shrink-0", className)} aria-label="ENCLAVE Formación - inicio">
      <Marca claro={claro} />
    </Link>
  );
}
