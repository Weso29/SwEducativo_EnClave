"use client";

import { useState } from "react";

/**
 * Boton de publicar/despublicar (y activar/desactivar) del back office.
 *
 * Tras persistir, una recarga completa garantiza que la fila refleje el dato
 * actual sin depender de la invalidacion o del router interno de RSC.
 */
export function BotonAlternar({
  accion,
  id,
  etiqueta,
}: {
  accion: (datos: FormData) => Promise<void>;
  id: string;
  etiqueta: string;
}) {
  const [pendiente, setPendiente] = useState(false);
  const [fallo, setFallo] = useState(false);

  return (
    <button
      type="button"
      disabled={pendiente}
      aria-busy={pendiente}
      onClick={() => {
        const datos = new FormData();
        datos.set("id", id);
        setPendiente(true);
        setFallo(false);
        void accion(datos)
          .then(() => window.location.reload())
          .catch(() => {
            setFallo(true);
            setPendiente(false);
          });
      }}
      className="text-sm font-medium text-neutro-600 transition-colors hover:text-marca-700 disabled:opacity-50"
    >
      {pendiente ? "Guardando..." : fallo ? "Reintentar" : etiqueta}
    </button>
  );
}
