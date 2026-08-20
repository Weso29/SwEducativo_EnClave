"use client";

import { useActionState, useState } from "react";
import {
  Aviso,
  Boton,
  BotonEnlace,
  Campo,
  Entrada,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import {
  IconoCheckCirculo,
  IconoEscudo,
  IconoFlechaDerecha,
  IconoPremio,
  IconoReloj,
} from "@/components/ui/Iconos";
import { procesarCompra, type EstadoCheckout } from "@/lib/acciones/comercio";
import { cn, formatoCOP } from "@/lib/utils";

type Programa = {
  slug: string;
  titulo: string;
  resumen: string;
  precioCOP: number;
  gratuito: boolean;
  intensidad: number;
  modalidad: string;
  certificaHoras: number;
  experto: string;
  tieneCurso: boolean;
};

const INICIAL: EstadoCheckout = {};

export function FormularioCheckout({
  programa,
  comprador,
}: {
  programa: Programa;
  comprador: { nombre: string; email: string };
}) {
  const [estado, accion, pendiente] = useActionState(procesarCompra, INICIAL);
  const [metodo, setMetodo] = useState<"tarjeta-demo" | "pse-demo">("tarjeta-demo");

  /* ------------------------------------------------------- Confirmacion */
  if (estado.referencia) {
    return (
      <div className="mx-auto max-w-xl">
        <Tarjeta className="p-8 text-center">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-exito-50 text-exito-600">
            <IconoCheckCirculo className="size-7" />
          </span>

          <h2 className="mt-5 font-display text-2xl font-semibold">
            Matricula confirmada
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-neutro-600">
            {estado.mensaje}
          </p>

          <dl className="mt-6 space-y-3 rounded-lg border border-neutro-200 bg-neutro-50 p-5 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-neutro-500">Programa</dt>
              <dd className="text-right font-medium text-marca-900">
                {programa.titulo}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-neutro-500">Referencia</dt>
              <dd className="font-mono text-marca-900">{estado.referencia}</dd>
            </div>
            {estado.autorizacion ? (
              <div className="flex justify-between gap-4">
                <dt className="text-neutro-500">Autorizacion</dt>
                <dd className="font-mono text-marca-900">{estado.autorizacion}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4 border-t border-neutro-200 pt-3">
              <dt className="font-medium text-neutro-600">Total</dt>
              <dd className="font-display text-lg font-bold text-marca-900">
                {programa.gratuito ? "Gratuito" : formatoCOP(programa.precioCOP)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <BotonEnlace
              href={
                programa.tieneCurso
                  ? `/curso/${programa.slug}`
                  : `/programas/${programa.slug}`
              }
              tamano="lg"
            >
              {programa.tieneCurso ? "Comenzar curso" : "Ver programa"}
              <IconoFlechaDerecha className="size-[18px]" />
            </BotonEnlace>
            <BotonEnlace href="/panel" variante="secundario" tamano="lg">
              Ir a mi panel
            </BotonEnlace>
          </div>
        </Tarjeta>
      </div>
    );
  }

  /* ------------------------------------------------------------ Checkout */
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
      <form action={accion} className="min-w-0 space-y-6">
        <input type="hidden" name="programaSlug" value={programa.slug} />
        <input type="hidden" name="metodo" value={metodo} />

        {estado.error ? <Aviso tono="peligro">{estado.error}</Aviso> : null}

        <Aviso tono="alerta" titulo="Pasarela en modo demostracion">
          Este entorno no procesa pagos reales ni almacena datos de tarjetas. No
          escriba informacion financiera verdadera: los campos son ilustrativos y
          se descartan al enviar.
        </Aviso>

        <Tarjeta>
          <TarjetaCabecera
            titulo="Datos del participante"
            descripcion="Asi apareceran en su certificado"
          />
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Campo etiqueta="Nombre completo" htmlFor="nombre">
              <Entrada id="nombre" defaultValue={comprador.nombre} readOnly />
            </Campo>
            <Campo etiqueta="Correo electronico" htmlFor="correo">
              <Entrada id="correo" defaultValue={comprador.email} readOnly />
            </Campo>
          </div>
        </Tarjeta>

        {!programa.gratuito ? (
          <Tarjeta>
            <TarjetaCabecera titulo="Medio de pago" />
            <div className="p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { id: "tarjeta-demo", titulo: "Tarjeta", pie: "Credito o debito" },
                  { id: "pse-demo", titulo: "PSE", pie: "Debito a cuenta bancaria" },
                ].map((opcion) => (
                  <button
                    key={opcion.id}
                    type="button"
                    onClick={() => setMetodo(opcion.id as typeof metodo)}
                    aria-pressed={metodo === opcion.id}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-colors",
                      metodo === opcion.id
                        ? "border-marca-600 bg-marca-50"
                        : "border-neutro-200 bg-white hover:border-neutro-300",
                    )}
                  >
                    <p className="text-sm font-semibold text-marca-900">
                      {opcion.titulo}
                    </p>
                    <p className="mt-0.5 text-xs text-neutro-500">{opcion.pie}</p>
                  </button>
                ))}
              </div>

              {metodo === "tarjeta-demo" ? (
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Campo
                      etiqueta="Numero de tarjeta"
                      htmlFor="tarjeta"
                      ayuda="Campo ilustrativo. No se transmite ni se almacena."
                    >
                      <Entrada
                        id="tarjeta"
                        inputMode="numeric"
                        placeholder="0000 0000 0000 0000"
                        autoComplete="off"
                      />
                    </Campo>
                  </div>
                  <Campo etiqueta="Vencimiento" htmlFor="vence">
                    <Entrada id="vence" placeholder="MM/AA" autoComplete="off" />
                  </Campo>
                  <Campo etiqueta="Codigo de seguridad" htmlFor="cvv">
                    <Entrada id="cvv" placeholder="000" autoComplete="off" />
                  </Campo>
                </div>
              ) : (
                <div className="mt-5">
                  <Campo etiqueta="Entidad financiera" htmlFor="banco">
                    <Entrada
                      id="banco"
                      placeholder="Seleccione su banco (demostracion)"
                    />
                  </Campo>
                </div>
              )}
            </div>
          </Tarjeta>
        ) : null}

        <Boton type="submit" tamano="lg" className="w-full" disabled={pendiente}>
          {pendiente
            ? "Procesando..."
            : programa.gratuito
              ? "Confirmar inscripcion gratuita"
              : `Pagar ${formatoCOP(programa.precioCOP)}`}
        </Boton>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-neutro-500">
          <IconoEscudo className="mt-0.5 size-4 shrink-0 text-neutro-400" />
          Transaccion simulada mediante DemoPaymentProvider. La integracion con
          una pasarela real se realiza implementando la misma interfaz, sin
          cambios en esta pantalla.
        </p>
      </form>

      {/* ------------------------------------------------------- Resumen */}
      <Tarjeta className="p-5 lg:sticky lg:top-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
          Resumen de la orden
        </p>

        <h2 className="mt-4 font-display text-lg font-semibold leading-snug text-marca-900">
          {programa.titulo}
        </h2>
        <p className="mt-1 text-xs text-neutro-500">{programa.experto}</p>

        <p className="mt-3 text-sm leading-relaxed text-neutro-600">
          {programa.resumen}
        </p>

        <ul className="mt-5 space-y-2.5 border-t border-neutro-200 pt-5">
          <li className="flex items-center gap-2.5 text-sm text-neutro-600">
            <IconoReloj className="size-[18px] shrink-0 text-marca-500" />
            {programa.intensidad} horas - {programa.modalidad}
          </li>
          <li className="flex items-center gap-2.5 text-sm text-neutro-600">
            <IconoPremio className="size-[18px] shrink-0 text-marca-500" />
            Certificado de {programa.certificaHoras} horas
          </li>
        </ul>

        <div className="mt-5 flex items-baseline justify-between border-t border-neutro-200 pt-5">
          <span className="text-sm font-medium text-neutro-600">Total</span>
          <span className="font-display text-2xl font-bold text-marca-900">
            {programa.gratuito ? "Gratuito" : formatoCOP(programa.precioCOP)}
          </span>
        </div>

        {programa.gratuito ? (
          <Insignia tono="exito" className="mt-3">
            Sin costo
          </Insignia>
        ) : null}
      </Tarjeta>
    </div>
  );
}
