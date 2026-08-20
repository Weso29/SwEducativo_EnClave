import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Boton, Entrada, Tarjeta } from "@/components/ui";
import { IconoEscudo } from "@/components/ui/Iconos";

export const metadata: Metadata = {
  title: "Verificar certificado",
  description:
    "Compruebe la autenticidad de un certificado emitido por ENCLAVE Formacion.",
};

async function buscar(datos: FormData) {
  "use server";
  const codigo = String(datos.get("codigo") ?? "")
    .trim()
    .toUpperCase();
  if (codigo) redirect(`/verificar/${encodeURIComponent(codigo)}`);
}

export default function PaginaVerificarInicio() {
  return (
    <section className="contenedor py-16 sm:py-24">
      <div className="mx-auto max-w-lg">
        <div className="text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-marca-50 text-marca-600">
            <IconoEscudo className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold">
            Verificar un certificado
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-neutro-600">
            Escriba el codigo que aparece en el certificado para comprobar su
            autenticidad. La consulta es publica y no requiere cuenta.
          </p>
        </div>

        <Tarjeta className="mt-8 p-6">
          <form action={buscar} className="space-y-4">
            <div>
              <label
                htmlFor="codigo"
                className="mb-1.5 block text-sm font-medium text-marca-900"
              >
                Codigo de verificacion
              </label>
              <Entrada
                id="codigo"
                name="codigo"
                placeholder="ENC-2026-A7F3D9"
                className="font-mono uppercase tracking-wider"
                required
              />
              <p className="mt-1.5 text-xs text-neutro-500">
                Formato: ENC-anio-codigo. Ejemplo de demostracion:
                ENC-2026-A7F3D9
              </p>
            </div>

            <Boton type="submit" tamano="lg" className="w-full">
              Verificar certificado
            </Boton>
          </form>
        </Tarjeta>
      </div>
    </section>
  );
}
