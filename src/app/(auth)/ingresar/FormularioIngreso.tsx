"use client";

import Link from "next/link";
import { useActionState } from "react";
import { accionIngreso, type EstadoFormulario } from "@/lib/auth/acciones";
import { AvisoCredencialesDemo } from "@/components/auth/AvisoCredencialesDemo";
import { Aviso, Boton, Campo, Entrada } from "@/components/ui";

const INICIAL: EstadoFormulario = {};

export function FormularioIngreso({ redirigir }: { redirigir?: string }) {
  const [estado, accion, pendiente] = useActionState(accionIngreso, INICIAL);

  return (
    <>
      <form action={accion} className="mt-8 space-y-5" noValidate>
        {redirigir ? (
          <input type="hidden" name="redirigir" value={redirigir} />
        ) : null}

        {estado.error ? <Aviso tono="peligro">{estado.error}</Aviso> : null}

        <Campo etiqueta="Correo electrónico" htmlFor="email" requerido>
          <Entrada
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nombre@correo.com"
            required
          />
        </Campo>

        <Campo etiqueta="Contrasena" htmlFor="password" requerido>
          <Entrada
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Su contrasena"
            required
          />
        </Campo>

        <div className="flex justify-end">
          <Link
            href="/recuperar"
            className="text-sm font-medium text-marca-600 underline underline-offset-2"
          >
            ¿Olvidó su contraseña?
          </Link>
        </div>

        <Boton type="submit" tamano="lg" className="w-full" disabled={pendiente}>
          {pendiente ? "Verificando..." : "Iniciar sesión"}
        </Boton>
      </form>

      <AvisoCredencialesDemo />
    </>
  );
}
