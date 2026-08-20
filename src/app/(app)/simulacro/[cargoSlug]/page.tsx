import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Aviso } from "@/components/ui";
import { EjecutorSimulacro } from "@/components/concursos/EjecutorSimulacro";
import {
  MINUTOS_SIMULACRO,
  PREGUNTAS_SIMULACRO,
  seleccionarPreguntas,
} from "@/lib/concursos";
import type { Competencia } from "@/lib/ipc";
import { parseJSON } from "@/lib/utils";

export const metadata: Metadata = { title: "Simulacro" };
export const dynamic = "force-dynamic";

export default async function PaginaSimulacro({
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
      preguntas: { where: { activa: true, uso: { in: ["ambos", "simulacro"] } } },
    },
  });
  if (!cargo) notFound();

  const competencias = parseJSON<Competencia[]>(cargo.competencias, []);
  const nombrePorClave = new Map(competencias.map((c) => [c.clave, c.nombre]));

  const preguntas = seleccionarPreguntas(
    cargo.preguntas,
    competencias,
    PREGUNTAS_SIMULACRO,
  ).map((p) => ({
      id: p.id,
      enunciado: p.enunciado,
      competenciaNombre: nombrePorClave.get(p.competencia) ?? p.competencia,
      opciones: parseJSON<{ id: string; texto: string }[]>(p.opciones, []),
    }));

  return (
    <>
      <EncabezadoPagina
        volver={{ href: "/simulacro", etiqueta: "Simulacros" }}
        sobretitulo={`${cargo.convocatoria.entidad.nombre} - ${cargo.convocatoria.nombre}`}
        titulo={`Simulacro: ${cargo.nombre}`}
        descripcion={`${preguntas.length} preguntas en ${MINUTOS_SIMULACRO} minutos. Al agotarse el tiempo la prueba se envia automaticamente con lo respondido.`}
      />

      <Aviso tono="alerta" className="mb-6">
        El cronometro empieza a correr ahora. Puede navegar libremente entre
        preguntas y cambiar sus respuestas hasta finalizar.
      </Aviso>

      <EjecutorSimulacro
        cargoId={cargo.id}
        preguntas={preguntas}
        minutos={MINUTOS_SIMULACRO}
      />
    </>
  );
}
