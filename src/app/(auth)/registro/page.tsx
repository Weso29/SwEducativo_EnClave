import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { obtenerUsuario } from "@/lib/auth/session";
import { FormularioRegistro } from "./FormularioRegistro";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function PaginaRegistro({
  searchParams,
}: {
  searchParams: Promise<{ redirigir?: string }>;
}) {
  const { redirigir } = await searchParams;
  const usuario = await obtenerUsuario();
  if (usuario) redirect(redirigir ?? "/panel");

  return (
    <div>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">
        Crear cuenta gratuita
      </h1>
      <p className="mt-2 text-[15px] text-neutro-600">
        Acceda al Observatorio, realice su diagnostico y explore el catalogo
        completo sin costo.
      </p>

      <FormularioRegistro redirigir={redirigir} />

      <p className="mt-6 text-center text-sm text-neutro-600">
        Ya tiene cuenta?{" "}
        <Link
          href={
            redirigir
              ? `/ingresar?redirigir=${encodeURIComponent(redirigir)}`
              : "/ingresar"
          }
          className="font-medium text-marca-700 underline underline-offset-2"
        >
          Iniciar sesion
        </Link>
      </p>
    </div>
  );
}
