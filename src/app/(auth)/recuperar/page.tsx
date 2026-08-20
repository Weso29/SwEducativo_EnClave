import type { Metadata } from "next";
import Link from "next/link";
import { FormularioRecuperacion } from "./FormularioRecuperacion";

export const metadata: Metadata = { title: "Recuperar acceso" };

export default function PaginaRecuperar() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">
        Recuperar acceso
      </h1>
      <p className="mt-2 text-[15px] text-neutro-600">
        Le enviaremos un codigo de verificacion para restablecer su contrasena.
      </p>

      <FormularioRecuperacion />

      <p className="mt-6 text-center text-sm text-neutro-600">
        Recordo su contrasena?{" "}
        <Link
          href="/ingresar"
          className="font-medium text-marca-700 underline underline-offset-2"
        >
          Iniciar sesion
        </Link>
      </p>
    </div>
  );
}
