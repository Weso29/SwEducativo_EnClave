"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const SECCIONES = [
  { href: "/admin", etiqueta: "Resumen", exacta: true },
  { href: "/admin/programas", etiqueta: "Programas" },
  { href: "/admin/expertos", etiqueta: "Expertos" },
  { href: "/admin/observatorio", etiqueta: "Observatorio" },
  { href: "/admin/preguntas", etiqueta: "Preguntas" },
  { href: "/admin/usuarios", etiqueta: "Usuarios" },
  { href: "/admin/certificados", etiqueta: "Certificados" },
];

export function NavegacionAdmin() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administración" className="tabla-scroll mb-7 border-b border-neutro-200">
      <div className="flex min-w-max gap-1">
        {SECCIONES.map((seccion) => {
          const activa = seccion.exacta ? pathname === seccion.href : pathname.startsWith(seccion.href);
          return (
            <Link
              key={seccion.href}
              href={seccion.href}
              className={cn(
                "border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                activa
                  ? "border-acento-500 text-marca-800"
                  : "border-transparent text-neutro-500 hover:text-marca-700",
              )}
            >
              {seccion.etiqueta}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
