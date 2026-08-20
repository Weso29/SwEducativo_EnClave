"use client";

import { useActionState } from "react";
import {
  accionActualizarPerfil,
  type EstadoFormulario,
} from "@/lib/auth/acciones";
import { Aviso, AreaTexto, Boton, Campo, Entrada } from "@/components/ui";
import type { UsuarioSesion } from "@/lib/auth/session";

const INICIAL: EstadoFormulario = {};

export function FormularioPerfil({ usuario }: { usuario: UsuarioSesion }) {
  const [estado, accion, pendiente] = useActionState(
    accionActualizarPerfil,
    INICIAL,
  );

  return (
    <form action={accion} className="space-y-5">
      {estado.error ? <Aviso tono="peligro">{estado.error}</Aviso> : null}
      {estado.exito ? <Aviso tono="exito">{estado.exito}</Aviso> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Nombre" htmlFor="nombre" requerido>
          <Entrada id="nombre" name="nombre" defaultValue={usuario.nombre} required />
        </Campo>
        <Campo etiqueta="Apellidos" htmlFor="apellido" requerido>
          <Entrada
            id="apellido"
            name="apellido"
            defaultValue={usuario.apellido}
            required
          />
        </Campo>
      </div>

      <Campo
        etiqueta="Correo electronico"
        htmlFor="email"
        ayuda="El correo identifica su cuenta y no puede modificarse en el prototipo."
      >
        <Entrada id="email" defaultValue={usuario.email} readOnly />
      </Campo>

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Telefono" htmlFor="telefono">
          <Entrada
            id="telefono"
            name="telefono"
            type="tel"
            defaultValue={usuario.telefono ?? ""}
            placeholder="+57 300 000 0000"
          />
        </Campo>
        <Campo etiqueta="Ciudad" htmlFor="ciudad">
          <Entrada
            id="ciudad"
            name="ciudad"
            defaultValue={usuario.ciudad ?? ""}
            placeholder="Bogota D.C."
          />
        </Campo>
      </div>

      <Campo etiqueta="Profesion o cargo" htmlFor="profesion">
        <Entrada
          id="profesion"
          name="profesion"
          defaultValue={usuario.profesion ?? ""}
          placeholder="Abogada litigante"
        />
      </Campo>

      <Campo
        etiqueta="Presentacion"
        htmlFor="bio"
        ayuda="Breve descripcion de su trayectoria y sus objetivos de formacion."
      >
        <AreaTexto id="bio" name="bio" defaultValue={usuario.bio ?? ""} rows={4} />
      </Campo>

      <fieldset className="rounded-lg border border-neutro-200 p-4">
        <legend className="px-1.5 text-sm font-medium text-marca-900">
          Preferencias de notificacion
        </legend>
        <div className="space-y-3">
          {[
            {
              name: "notificarNovedades",
              defecto: usuario.notificarNovedades,
              etiqueta: "Novedades del Observatorio Juridico",
              ayuda: "Resumen de las publicaciones mas relevantes.",
            },
            {
              name: "notificarProgreso",
              defecto: usuario.notificarProgreso,
              etiqueta: "Recordatorios de progreso",
              ayuda: "Avisos cuando lleve varios dias sin avanzar en un programa.",
            },
          ].map((pref) => (
            <label key={pref.name} className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name={pref.name}
                defaultChecked={pref.defecto}
                className="mt-0.5 size-4 shrink-0 accent-[var(--color-marca-700)]"
              />
              <span>
                <span className="block text-sm font-medium text-marca-800">
                  {pref.etiqueta}
                </span>
                <span className="block text-xs text-neutro-500">{pref.ayuda}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 border-t border-neutro-200 pt-3 text-xs text-neutro-400">
          El prototipo no envia correos: la preferencia se guarda para cuando se
          conecte un proveedor de mensajeria.
        </p>
      </fieldset>

      <div className="flex justify-end">
        <Boton type="submit" disabled={pendiente}>
          {pendiente ? "Guardando..." : "Guardar cambios"}
        </Boton>
      </div>
    </form>
  );
}
