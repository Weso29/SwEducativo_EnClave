"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EnlaceMarca } from "@/components/marca/Logo";
import { Avatar } from "@/components/ui";
import {
  IconoBrujula,
  IconoCerrar,
  IconoChat,
  IconoDiana,
  IconoDocumento,
  IconoEngranaje,
  IconoGrafico,
  IconoLibro,
  IconoMenu,
  IconoPremio,
  IconoSalir,
  IconoUsuario,
} from "@/components/ui/Iconos";
import { accionSalir } from "@/lib/auth/acciones";
import { cn } from "@/lib/utils";

type Item = {
  href: string;
  etiqueta: string;
  icono: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

const GRUPOS: { titulo: string; items: Item[] }[] = [
  {
    titulo: "Aprendizaje",
    items: [
      { href: "/panel", etiqueta: "Panel", icono: IconoGrafico },
      { href: "/mis-programas", etiqueta: "Mis programas", icono: IconoLibro },
      { href: "/certificados", etiqueta: "Certificados", icono: IconoPremio },
    ],
  },
  {
    titulo: "Concursos",
    items: [
      { href: "/ruta-al-cargo", etiqueta: "Ruta al Cargo", icono: IconoBrujula },
      { href: "/simulacro", etiqueta: "Simulacros", icono: IconoDiana },
    ],
  },
  {
    titulo: "Conocimiento",
    items: [
      { href: "/observatorio", etiqueta: "Observatorio", icono: IconoDocumento },
      { href: "/justic-ia", etiqueta: "Justic-IA", icono: IconoChat },
    ],
  },
];

const ITEM_PERFIL: Item = {
  href: "/perfil",
  etiqueta: "Mi perfil",
  icono: IconoUsuario,
};

const ITEM_ADMIN: Item = {
  href: "/admin",
  etiqueta: "Administracion",
  icono: IconoEngranaje,
};

export type UsuarioNav = {
  nombre: string;
  apellido: string;
  email: string;
  rol: string;
  iniciales: string;
};

function esActivo(ruta: string, href: string): boolean {
  if (href === "/panel") return ruta === "/panel";
  return ruta === href || ruta.startsWith(`${href}/`);
}

function ListaNavegacion({
  usuario,
  alNavegar,
}: {
  usuario: UsuarioNav;
  alNavegar?: () => void;
}) {
  const ruta = usePathname();

  const grupos = [
    ...GRUPOS,
    {
      titulo: "Cuenta",
      items: usuario.rol === "admin" ? [ITEM_PERFIL, ITEM_ADMIN] : [ITEM_PERFIL],
    },
  ];

  return (
    <nav className="flex flex-1 flex-col gap-6 px-3 py-5" aria-label="Navegacion de la aplicacion">
      {grupos.map((grupo) => (
        <div key={grupo.titulo}>
          <p className="px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-marca-300">
            {grupo.titulo}
          </p>
          <ul className="space-y-0.5">
            {grupo.items.map((item) => {
              const activo = esActivo(ruta, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={alNavegar}
                    aria-current={activo ? "page" : undefined}
                    className={cn(
                      "flex min-h-[42px] items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                      activo
                        ? "bg-white/12 text-white"
                        : "text-marca-200 hover:bg-white/6 hover:text-white",
                    )}
                  >
                    <item.icono
                      className={cn(
                        "size-[18px] shrink-0",
                        activo ? "text-acento-300" : "text-marca-300",
                      )}
                    />
                    {item.etiqueta}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function PieUsuario({ usuario }: { usuario: UsuarioNav }) {
  return (
    <div className="border-t border-white/10 p-3">
      <div className="flex items-center gap-3 rounded-md px-2 py-2">
        <Avatar iniciales={usuario.iniciales} tamano="sm" tono="acento" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">
            {usuario.nombre} {usuario.apellido}
          </p>
          <p className="truncate text-xs text-marca-300">{usuario.email}</p>
        </div>
      </div>
      <form action={accionSalir}>
        <button
          type="submit"
          className="mt-1 flex min-h-[42px] w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-marca-200 transition-colors hover:bg-white/6 hover:text-white"
        >
          <IconoSalir className="size-[18px] shrink-0 text-marca-300" />
          Cerrar sesion
        </button>
      </form>
    </div>
  );
}

export function BarraLateral({ usuario }: { usuario: UsuarioNav }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-marca-900 lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-5">
        <EnlaceMarca href="/panel" claro />
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <ListaNavegacion usuario={usuario} />
        <PieUsuario usuario={usuario} />
      </div>
    </aside>
  );
}

export function CabeceraMovil({ usuario }: { usuario: UsuarioNav }) {
  const [abierto, setAbierto] = useState(false);
  const ruta = usePathname();

  // Cierra el cajon al cambiar de ruta.
  useEffect(() => setAbierto(false), [ruta]);

  // Bloquea el scroll del fondo mientras el cajon esta abierto.
  useEffect(() => {
    document.body.style.overflow = abierto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [abierto]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutro-200 bg-white px-4 lg:hidden">
        <EnlaceMarca href="/panel" />
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-marca-800"
          aria-label="Abrir menu de navegacion"
          aria-expanded={abierto}
        >
          <IconoMenu className="size-6" />
        </button>
      </header>

      {abierto ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-marca-950/60"
            onClick={() => setAbierto(false)}
            aria-label="Cerrar menu"
            tabIndex={-1}
          />
          <div className="aparecer absolute inset-y-0 left-0 flex w-[min(17rem,85vw)] flex-col bg-marca-900 shadow-2xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
              <EnlaceMarca href="/panel" claro />
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="inline-flex size-10 items-center justify-center rounded-md text-marca-200 hover:text-white"
                aria-label="Cerrar menu"
              >
                <IconoCerrar className="size-5" />
              </button>
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto">
              <ListaNavegacion usuario={usuario} alNavegar={() => setAbierto(false)} />
              <PieUsuario usuario={usuario} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
