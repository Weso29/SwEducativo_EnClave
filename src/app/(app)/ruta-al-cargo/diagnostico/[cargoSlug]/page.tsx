import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Aviso } from "@/components/ui";
import { EjecutorDiagnostico } from "@/components/concursos/EjecutorDiagnostico";
import { PREGUNTAS_DIAGNOSTICO, seleccionarPreguntas } from "@/lib/concursos";
import type { Competencia } from "@/lib/ipc";
import { parseJSON } from "@/lib/utils";

export const metadata: Metadata = { title: "Diagnostico" };
export const dynamic = "force-dynamic";

export default async function PaginaDiagnostico({
  params,
}: {
  params: Promise<{ cargoSlug: string }>;
}) {
  const { cargoSlug } = await params;
  await requerirUsuario();

  const cargo = await db.cargo.findUnique({
    where: { slug: cargoSlug },
    include: {
      convocatoria: { include: { entidad: true } },
      preguntas: { where: { activa: true, uso: { in: ["ambos", "diagnostico"] } } },
    },
  });
  if (!cargo) notFound();

  const competencias = parseJSON<Competencia[]>(cargo.competencias, []);
  const nombrePorClave = new Map(competencias.map((c) => [c.clave, c.nombre]));

  // Seleccion determinista: siempre el mismo conjunto para el mismo cargo, de
  // modo que la demostracion sea reproducible.
  const preguntas = seleccionarPreguntas(
    cargo.preguntas,
    competencias,
    PREGUNTAS_DIAGNOSTICO,
  ).map((p) => ({
      id: p.id,
      enunciado: p.enunciado,
      competenciaNombre: nombrePorClave.get(p.competencia) ?? p.competencia,
      opciones: parseJSON<{ id: string; texto: string }[]>(p.opciones, []),
    }));

  return (
    <>
      <EncabezadoPagina
        volver={{ href: "/ruta-al-cargo", etiqueta: "Ruta al Cargo" }}
        sobretitulo={`${cargo.convocatoria.entidad.nombre} - ${cargo.convocatoria.nombre}`}
        titulo={`Diagnostico: ${cargo.nombre}`}
        descripcion={`${preguntas.length} preguntas sobre las ${competencias.length} competencias del perfil. Sin limite de tiempo: responda con calma para que el resultado sea util.`}
      />

      <Aviso tono="info" className="mb-6">
        Las preguntas son material de demostracion elaborado para el prototipo.
        No reproducen pruebas reales de la convocatoria.
      </Aviso>

      <EjecutorDiagnostico cargoId={cargo.id} preguntas={preguntas} />
    </>
  );
}
