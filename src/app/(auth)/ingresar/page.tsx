import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { obtenerUsuario } from "@/lib/auth/session";
import { FormularioIngreso } from "./FormularioIngreso";

export const metadata: Metadata = { title: "Iniciar sesion" };

export default async function PaginaIngreso({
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
        Iniciar sesion
      </h1>
      <p className="mt-2 text-[15px] text-neutro-600">
        Acceda a sus programas, su Ruta al Cargo y sus certificados.
      </p>

      <FormularioIngreso redirigir={redirigir} />

      <p className="mt-6 text-center text-sm text-neutro-600">
        No tiene cuenta?{" "}
        <Link
          href={
            redirigir
              ? `/registro?redirigir=${encodeURIComponent(redirigir)}`
              : "/registro"
          }
          className="font-medium text-marca-700 underline underline-offset-2"
        >
          Crear cuenta gratuita
        </Link>
      </p>
    </div>
  );
}
