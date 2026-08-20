import Link from "next/link";
import { Marca } from "@/components/marca/Logo";
import { IconoFlechaIzquierda } from "@/components/ui/Iconos";

export default function LayoutAuth({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel de marca: solo en pantallas anchas. */}
      <aside className="trama-marca hidden flex-col justify-between p-12 lg:flex">
        <Link href="/">
          <Marca claro />
        </Link>

        <div className="max-w-md">
          <h2 className="font-display text-3xl font-semibold leading-tight text-white">
            Formación jurídica y preparación profesional respaldadas por ENCLAVE
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-marca-100">
            Su cuenta reúne en un solo lugar los programas que cursa, su
            preparación para concursos, las novedades del Observatorio y el
            asistente de estudio Justic-IA.
          </p>

          <ul className="mt-8 space-y-3">
            {[
              "Progreso y certificados verificables",
              "Diagnóstico por competencias e indicador IPC",
              "Simulacros cronometrados con retroalimentación",
            ].map((punto) => (
              <li key={punto} className="flex items-start gap-2.5">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-acento-400" />
                <span className="text-sm text-marca-100">{punto}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs leading-relaxed text-marca-300">
          Más de 15 años de experiencia jurídica, ahora en una experiencia digital de formación.
        </p>
      </aside>

      <main
        id="contenido"
        className="flex flex-col justify-center bg-neutro-50 px-5 py-10 sm:px-8"
      >
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/">
              <Marca />
            </Link>
          </div>

          {children}

          <div className="mt-8 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-neutro-500 transition-colors hover:text-marca-700"
            >
              <IconoFlechaIzquierda className="size-4" />
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
