import type { Metadata } from "next";
import { db } from "@/lib/db";
import { obtenerUsuario } from "@/lib/auth/session";
import { obtenerProveedorIA, SUGERENCIAS_INICIALES } from "@/lib/ai";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  BotonEnlace,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import { ChatJusticIA } from "@/components/justicia/Chat";
import {
  IconoCheckCirculo,
  IconoChispa,
  IconoDocumento,
  IconoEscudo,
  IconoFlechaDerecha,
} from "@/components/ui/Iconos";

export const metadata: Metadata = {
  title: "Justic-IA",
  description:
    "Asistente de estudio que responde sobre el material de sus programas citando siempre la fuente.",
};

export const dynamic = "force-dynamic";

const CARACTERISTICAS = [
  {
    icono: IconoDocumento,
    titulo: "Responde con el material de la plataforma",
    texto:
      "No busca en internet ni improvisa: recupera de los contenidos de sus programas y del Observatorio Juridico.",
  },
  {
    icono: IconoEscudo,
    titulo: "Muestra siempre sus fuentes",
    texto:
      "Cada respuesta indica de que leccion o publicacion proviene, para que usted pueda verificarla.",
  },
  {
    icono: IconoChispa,
    titulo: "Sugiere como profundizar",
    texto:
      "Propone preguntas de seguimiento construidas sobre el material que acaba de citar.",
  },
  {
    icono: IconoCheckCirculo,
    titulo: "Advierte su alcance",
    texto:
      "Recuerda en cada respuesta que su proposito es educativo y que no sustituye la asesoria juridica.",
  },
];

export default async function PaginaJusticIA() {
  const usuario = await obtenerUsuario();
  const proveedor = obtenerProveedorIA();

  const totalFragmentos = await db.fragmentoConocimiento.count();

  /* --------------------------------------------- Experiencia autenticada */
  if (usuario) {
    return (
      <>
        <EncabezadoPagina
          sobretitulo="Justic-IA"
          titulo="Preguntele a su curso"
          descripcion="Consulte el material de sus programas y del Observatorio. Cada respuesta indica las fuentes que utilizo."
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
          <div className="min-w-0">
            <ChatJusticIA
              sugerenciasIniciales={SUGERENCIAS_INICIALES}
              proveedorInicial={proveedor.nombre}
            />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-6">
            <Tarjeta>
              <TarjetaCabecera titulo="Como funciona" />
              <ul className="space-y-4 p-5">
                {CARACTERISTICAS.map((c) => (
                  <li key={c.titulo} className="flex gap-3">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-marca-50 text-marca-600">
                      <c.icono className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-marca-900">
                        {c.titulo}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-neutro-600">
                        {c.texto}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Tarjeta>

            <Tarjeta className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
                Base de conocimiento
              </p>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums text-marca-900">
                {totalFragmentos}
              </p>
              <p className="mt-1 text-sm text-neutro-600">
                fragmentos indexados desde los cursos, el Observatorio y las
                normas de referencia.
              </p>

              {proveedor.nombre === "demo" ? (
                <p className="mt-4 border-t border-neutro-200 pt-3 text-xs leading-relaxed text-neutro-500">
                  En modo demostracion las respuestas son deterministas: se
                  componen a partir de los fragmentos recuperados. Al configurar
                  AI_PROVIDER y la clave correspondiente, la misma pantalla
                  consume un modelo real sin cambios.
                </p>
              ) : null}
            </Tarjeta>
          </aside>
        </div>
      </>
    );
  }

  /* --------------------------------------------------- Pagina de producto */
  return (
    <>
      <EncabezadoPagina
        sobretitulo="Justic-IA"
        titulo="Preguntele a su curso"
        descripcion="Un asistente de estudio que responde sobre el material de sus programas y del Observatorio Juridico, citando siempre de donde sale cada afirmacion."
      />

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <Tarjeta>
            <TarjetaCabecera titulo="Que hace y que no hace" />
            <ul className="space-y-5 p-5">
              {CARACTERISTICAS.map((c) => (
                <li key={c.titulo} className="flex gap-3.5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-marca-50 text-marca-600">
                    <c.icono className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-marca-900">{c.titulo}</p>
                    <p className="mt-1 text-sm leading-relaxed text-neutro-600">
                      {c.texto}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Tarjeta>

          <Tarjeta className="p-6">
            <h2 className="font-display text-lg font-semibold text-marca-900">
              Empiece a usarlo
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutro-600">
              Justic-IA esta disponible para todas las cuentas, incluidas las
              gratuitas. Su historial de conversaciones queda asociado a su
              perfil.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <BotonEnlace href="/registro?redirigir=/justic-ia" tamano="lg">
                Crear cuenta gratuita
                <IconoFlechaDerecha className="size-[18px]" />
              </BotonEnlace>
              <BotonEnlace
                href="/ingresar?redirigir=/justic-ia"
                variante="secundario"
                tamano="lg"
              >
                Iniciar sesion
              </BotonEnlace>
            </div>
          </Tarjeta>
        </div>

        {/* Muestra de una conversacion real del modo demostracion. */}
        <Tarjeta className="overflow-hidden">
          <div className="flex items-center gap-3 border-b border-neutro-200 bg-neutro-50 px-5 py-3.5">
            <span className="inline-flex size-8 items-center justify-center rounded-md bg-marca-700 text-white">
              <IconoChispa className="size-[18px]" />
            </span>
            <div>
              <p className="text-sm font-semibold text-marca-900">Justic-IA</p>
              <p className="text-xs text-neutro-500">Ejemplo de conversacion</p>
            </div>
            <Insignia tono="neutro" className="ml-auto">
              Modo demostracion
            </Insignia>
          </div>

          <div className="space-y-5 p-5">
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-lg rounded-br-sm bg-marca-700 px-4 py-2.5 text-sm text-white">
                Que es la debida diligencia algoritmica?
              </p>
            </div>

            <div className="max-w-[92%]">
              <div className="space-y-2 rounded-lg rounded-bl-sm bg-neutro-100 px-4 py-3 text-sm leading-relaxed text-neutro-700">
                <p>
                  La lista de verificacion se responde por escrito antes de
                  adoptar cualquier herramienta, y ese archivo es la evidencia de
                  su diligencia. Cubre seis bloques: proposito, datos, calidad de
                  la salida, trazabilidad, control humano y responsabilidad.
                </p>
                <p className="text-xs italic text-neutro-500">
                  Si tres o mas bloques quedan sin respuesta, la herramienta no
                  esta lista para trabajo juridico.
                </p>
              </div>

              <div className="mt-2.5 rounded-md border border-neutro-200 bg-white p-3">
                <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-neutro-400">
                  <IconoDocumento className="size-3.5" />
                  Fuentes utilizadas
                </p>
                <ul className="mt-2 space-y-1.5">
                  <li className="flex flex-wrap items-center gap-2">
                    <Insignia tono="marca">curso</Insignia>
                    <span className="text-xs text-neutro-600">
                      Fundamentos de IA aplicada al Derecho - Seccion 3
                    </span>
                  </li>
                  <li className="flex flex-wrap items-center gap-2">
                    <Insignia tono="info">observatorio</Insignia>
                    <span className="text-xs text-neutro-600">
                      Debida diligencia algoritmica
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-neutro-200 pt-4">
              {SUGERENCIAS_INICIALES.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-neutro-300 px-3 py-1.5 text-xs text-neutro-500"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </Tarjeta>
      </div>
    </>
  );
}
