import { CabeceraPublica } from "./CabeceraPublica";
import { PiePublico } from "./PiePublico";
import { BarraLateral, CabeceraMovil, type UsuarioNav } from "./NavegacionApp";
import type { UsuarioSesion } from "@/lib/auth/session";
import { iniciales } from "@/lib/utils";

/**
 * Los dos marcos del producto.
 *
 * Tres secciones -- Observatorio, Ruta al Cargo y Justic-IA -- existen en una
 * sola URL y cambian de marco segun haya sesion: el visitante ve la cabecera
 * publica y el usuario autenticado ve la barra lateral de la aplicacion. Por
 * eso los marcos viven en componentes y no directamente en los layouts.
 */

export function MarcoPublico({
  usuario,
  children,
}: {
  usuario: UsuarioSesion | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <CabeceraPublica usuario={usuario ? { nombre: usuario.nombre } : null} />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <PiePublico />
    </div>
  );
}

export function MarcoApp({
  usuario,
  children,
}: {
  usuario: UsuarioSesion;
  children: React.ReactNode;
}) {
  const datosNav: UsuarioNav = {
    nombre: usuario.nombre,
    apellido: usuario.apellido,
    email: usuario.email,
    rol: usuario.rol,
    iniciales: iniciales(usuario.nombre, usuario.apellido),
  };

  return (
    <div className="min-h-screen bg-neutro-50">
      <BarraLateral usuario={datosNav} />
      <CabeceraMovil usuario={datosNav} />
      <div className="lg:pl-64">
        <main id="contenido" className="px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
