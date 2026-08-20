"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { EnlaceMarca } from "@/components/marca/Logo";
import { BotonEnlace } from "@/components/ui";
import { IconoCerrar, IconoMenu } from "@/components/ui/Iconos";
import { cn } from "@/lib/utils";

const NAVEGACION = [
  { href: "/programas", etiqueta: "Formacion" },
  { href: "/ruta-al-cargo", etiqueta: "Ruta al Cargo 360" },
  { href: "/observatorio", etiqueta: "Observatorio" },
  { href: "/justic-ia", etiqueta: "Justic-IA" },
];

export function CabeceraPublica({
  usuario,
}: {
  usuario: { nombre: string } | null;
}) {
  const [abierto, setAbierto] = useState(false);
  const ruta = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-neutro-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <EnlaceMarca />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {NAVEGACION.map((item) => {
            const activo = ruta.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  activo
                    ? "bg-marca-50 text-marca-800"
                    : "text-neutro-600 hover:bg-neutro-100 hover:text-marca-800",
                )}
              >
                {item.etiqueta}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {usuario ? (
            <BotonEnlace href="/panel" tamano="sm">
              Ir a mi panel
            </BotonEnlace>
          ) : (
            <>
              <BotonEnlace href="/ingresar" variante="fantasma" tamano="sm">
                Iniciar sesion
              </BotonEnlace>
              <BotonEnlace href="/registro" tamano="sm">
                Crear cuenta
              </BotonEnlace>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-marca-800 lg:hidden"
          aria-label={abierto ? "Cerrar menu" : "Abrir menu"}
          aria-expanded={abierto}
        >
          {abierto ? (
            <IconoCerrar className="size-6" />
          ) : (
            <IconoMenu className="size-6" />
          )}
        </button>
      </div>

      {abierto ? (
        <div className="aparecer border-t border-neutro-200 bg-white lg:hidden">
          <nav className="contenedor flex flex-col py-3" aria-label="Principal movil">
            {NAVEGACION.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setAbierto(false)}
                className="rounded-md px-3 py-3 text-[15px] font-medium text-neutro-700 hover:bg-neutro-100"
              >
                {item.etiqueta}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-neutro-200 pt-3">
              {usuario ? (
                <BotonEnlace href="/panel" onClick={() => setAbierto(false)}>
                  Ir a mi panel
                </BotonEnlace>
              ) : (
                <>
                  <BotonEnlace
                    href="/ingresar"
                    variante="secundario"
                    onClick={() => setAbierto(false)}
                  >
                    Iniciar sesion
                  </BotonEnlace>
                  <BotonEnlace href="/registro" onClick={() => setAbierto(false)}>
                    Crear cuenta
                  </BotonEnlace>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
