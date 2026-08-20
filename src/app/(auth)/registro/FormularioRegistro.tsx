"use client";

import { useActionState } from "react";
import { accionRegistro, type EstadoFormulario } from "@/lib/auth/acciones";
import { Aviso, Boton, Campo, Entrada } from "@/components/ui";

const INICIAL: EstadoFormulario = {};

export function FormularioRegistro({ redirigir }: { redirigir?: string }) {
  const [estado, accion, pendiente] = useActionState(accionRegistro, INICIAL);

  return (
    <form action={accion} className="mt-8 space-y-5" noValidate>
      {redirigir ? (
        <input type="hidden" name="redirigir" value={redirigir} />
      ) : null}

      {estado.error ? <Aviso tono="peligro">{estado.error}</Aviso> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo
          etiqueta="Nombre"
          htmlFor="nombre"
          requerido
          error={estado.campo === "nombre" ? estado.error : undefined}
        >
          <Entrada
            id="nombre"
            name="nombre"
            autoComplete="given-name"
            placeholder="Laura"
            required
          />
        </Campo>

        <Campo etiqueta="Apellidos" htmlFor="apellido" requerido>
          <Entrada
            id="apellido"
            name="apellido"
            autoComplete="family-name"
            placeholder="Gomez Herrera"
            required
          />
        </Campo>
      </div>

      <Campo
        etiqueta="Correo electronico"
        htmlFor="email"
        requerido
        error={estado.campo === "email" ? estado.error : undefined}
      >
        <Entrada
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
          required
        />
      </Campo>

      <Campo
        etiqueta="Contrasena"
        htmlFor="password"
        requerido
        ayuda="Minimo 8 caracteres, con al menos una letra y un numero."
        error={estado.campo === "password" ? estado.error : undefined}
      >
        <Entrada
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Cree una contrasena"
          required
        />
      </Campo>

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Ciudad" htmlFor="ciudad">
          <Entrada
            id="ciudad"
            name="ciudad"
            autoComplete="address-level2"
            placeholder="Bogota D.C."
          />
        </Campo>

        <Campo etiqueta="Profesion" htmlFor="profesion">
          <Entrada
            id="profesion"
            name="profesion"
            placeholder="Abogada litigante"
          />
        </Campo>
      </div>

      <Boton type="submit" tamano="lg" className="w-full" disabled={pendiente}>
        {pendiente ? "Creando cuenta..." : "Crear cuenta"}
      </Boton>

      <p className="text-xs leading-relaxed text-neutro-500">
        Al crear la cuenta acepta el tratamiento de sus datos personales
        conforme a la politica de privacidad de la plataforma. Este es un
        entorno de demostracion: no registre informacion sensible real.
      </p>
    </form>
  );
}
