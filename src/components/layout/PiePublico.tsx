import Link from "next/link";
import { Marca } from "@/components/marca/Logo";

const COLUMNAS = [
  {
    titulo: "Formacion",
    enlaces: [
      { href: "/programas", etiqueta: "Todos los programas" },
      { href: "/programas?tipo=diplomado", etiqueta: "Diplomados" },
      { href: "/programas?tipo=masterclass", etiqueta: "Masterclasses" },
      { href: "/programas?tipo=ruta", etiqueta: "Rutas de formacion" },
    ],
  },
  {
    titulo: "Concursos",
    enlaces: [
      { href: "/ruta-al-cargo", etiqueta: "Ruta al Cargo 360" },
      { href: "/programas?tipo=concurso", etiqueta: "Preparacion para concursos" },
      { href: "/ruta-al-cargo#ipc", etiqueta: "Que es el IPC" },
    ],
  },
  {
    titulo: "Conocimiento",
    enlaces: [
      { href: "/observatorio", etiqueta: "Observatorio Juridico" },
      { href: "/justic-ia", etiqueta: "Justic-IA" },
      { href: "/verificar", etiqueta: "Verificar certificado" },
    ],
  },
];

export function PiePublico() {
  return (
    <footer className="trama-marca mt-auto text-marca-100">
      <div className="contenedor py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Marca claro />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-marca-200">
              Plataforma de formacion virtual para profesionales del derecho:
              programas academicos, preparacion para concursos de meritos,
              actualizacion normativa y asistencia de estudio con inteligencia
              artificial.
            </p>
          </div>

          {COLUMNAS.map((col) => (
            <div key={col.titulo}>
              <h3 className="text-sm font-semibold text-white">{col.titulo}</h3>
              <ul className="mt-3 space-y-2">
                {col.enlaces.map((enlace) => (
                  <li key={enlace.href}>
                    <Link
                      href={enlace.href}
                      className="text-sm text-marca-200 transition-colors hover:text-white"
                    >
                      {enlace.etiqueta}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-marca-300 sm:flex-row sm:items-center sm:justify-between">
          <p>
            ENCLAVE Formación · Producto digital de ENCLAVE Asesorías y servicios S.A.S.
          </p>
          <p>
            Contenido academico y datos de demostracion. No constituye asesoria
            juridica.
          </p>
        </div>
      </div>
    </footer>
  );
}
