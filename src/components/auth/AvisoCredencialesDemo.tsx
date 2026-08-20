"use client";

import { useState } from "react";

const CUENTAS = [
  { rol: "Estudiante", email: "estudiante@enclave.co", clave: "Enclave2026" },
  { rol: "Administrador", email: "admin@enclave.co", clave: "Enclave2026" },
];

/**
 * Atajo de demostracion: rellena el formulario de ingreso con una cuenta seed.
 * Es un afordance del prototipo; desaparece cuando el producto salga a
 * produccion.
 */
export function AvisoCredencialesDemo() {
  const [copiado, setCopiado] = useState<string | null>(null);

  function rellenar(email: string, clave: string) {
    const campoEmail = document.querySelector<HTMLInputElement>("#email");
    const campoClave = document.querySelector<HTMLInputElement>("#password");
    if (campoEmail && campoClave) {
      // Se usa el setter nativo para que React registre el cambio.
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(campoEmail, email);
      campoEmail.dispatchEvent(new Event("input", { bubbles: true }));
      setter?.call(campoClave, clave);
      campoClave.dispatchEvent(new Event("input", { bubbles: true }));
      setCopiado(email);
    }
  }

  return (
    <div className="mt-6 rounded-lg border border-dashed border-neutro-300 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
        Accesos para revisión
      </p>
      <ul className="mt-3 space-y-2">
        {CUENTAS.map((cuenta) => (
          <li key={cuenta.email} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-marca-800">{cuenta.rol}</p>
              <p className="truncate text-xs text-neutro-500">
                {cuenta.email} / {cuenta.clave}
              </p>
            </div>
            <button
              type="button"
              onClick={() => rellenar(cuenta.email, cuenta.clave)}
              className="shrink-0 rounded-md border border-neutro-300 px-2.5 py-1.5 text-xs font-medium text-marca-700 transition-colors hover:bg-neutro-50"
            >
              {copiado === cuenta.email ? "Datos cargados" : "Usar acceso"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
