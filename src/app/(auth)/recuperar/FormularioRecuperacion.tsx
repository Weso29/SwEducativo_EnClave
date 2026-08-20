"use client";

import { useActionState, useState } from "react";
import {
  accionRestablecer,
  accionSolicitarRecuperacion,
  type EstadoFormulario,
} from "@/lib/auth/acciones";
import { Aviso, Boton, Campo, Entrada } from "@/components/ui";

const INICIAL: EstadoFormulario & { codigo?: string } = {};

export function FormularioRecuperacion() {
  const [solicitud, pedirCodigo, pidiendo] = useActionState(
    accionSolicitarRecuperacion,
    INICIAL,
  );
  const [restablecimiento, restablecer, restableciendo] = useActionState(
    accionRestablecer,
    INICIAL as EstadoFormulario,
  );
  const [email, setEmail] = useState("");

  // Segundo paso: se muestra en cuanto la solicitud devuelve un codigo.
  if (solicitud.codigo) {
    return (
      <form action={restablecer} className="mt-8 space-y-5" noValidate>
        <Aviso tono="exito" titulo="Codigo generado">
          {solicitud.exito}
        </Aviso>

        <Aviso tono="alerta" titulo="Entrega simulada">
          Este entorno no tiene servicio de correo configurado, asi que el
          codigo se muestra aqui:{" "}
          <strong className="font-mono tracking-widest">
            {solicitud.codigo}
          </strong>
          . Al conectar un proveedor de correo solo cambia el canal de entrega.
        </Aviso>

        {restablecimiento.error ? (
          <Aviso tono="peligro">{restablecimiento.error}</Aviso>
        ) : null}

        <input type="hidden" name="email" value={email} />

        <Campo etiqueta="Codigo de verificacion" htmlFor="codigo" requerido>
          <Entrada
            id="codigo"
            name="codigo"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            className="font-mono tracking-[0.3em]"
            required
          />
        </Campo>

        <Campo
          etiqueta="Nueva contrasena"
          htmlFor="password"
          requerido
          ayuda="Minimo 8 caracteres, con al menos una letra y un numero."
        >
          <Entrada
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
          />
        </Campo>

        <Boton
          type="submit"
          tamano="lg"
          className="w-full"
          disabled={restableciendo}
        >
          {restableciendo ? "Restableciendo..." : "Restablecer contrasena"}
        </Boton>
      </form>
    );
  }

  return (
    <form action={pedirCodigo} className="mt-8 space-y-5" noValidate>
      {solicitud.error ? <Aviso tono="peligro">{solicitud.error}</Aviso> : null}
      {solicitud.exito && !solicitud.codigo ? (
        <Aviso tono="exito">{solicitud.exito}</Aviso>
      ) : null}

      <Campo etiqueta="Correo electronico" htmlFor="email" requerido>
        <Entrada
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </Campo>

      <Boton type="submit" tamano="lg" className="w-full" disabled={pidiendo}>
        {pidiendo ? "Enviando..." : "Enviar codigo de recuperacion"}
      </Boton>
    </form>
  );
}
