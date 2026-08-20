import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { alternarPregunta } from "@/lib/acciones/admin";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { BotonEnlace, Insignia, Tarjeta } from "@/components/ui";

export const metadata: Metadata = { title: "Preguntas · Administración" };
export const dynamic = "force-dynamic";
export default async function AdminPreguntas({ searchParams }: { searchParams: Promise<{ cargo?: string }> }) {
  const { cargo = "" } = await searchParams;
  const [preguntas, cargos] = await Promise.all([
    db.pregunta.findMany({ where: cargo ? { cargoId: cargo } : undefined, include: { cargo: { include: { convocatoria: { include: { entidad: true } } } } }, orderBy: [{ cargo: { nombre: "asc" } }, { competencia: "asc" }] }),
    db.cargo.findMany({ orderBy: { nombre: "asc" } }),
  ]);
  return <><EncabezadoPagina sobretitulo="Ruta al Cargo" titulo="Banco de preguntas" descripcion="Contenido pedagógico usado en diagnósticos y simulacros." accion={<BotonEnlace href="/admin/preguntas/nueva">Crear pregunta</BotonEnlace>} />
    <form className="mb-4 flex max-w-xl gap-2"><select name="cargo" defaultValue={cargo} className="min-h-11 flex-1 rounded-md border border-neutro-300 bg-white px-3 text-sm"><option value="">Todos los cargos</option>{cargos.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select><button className="rounded-md border border-neutro-300 bg-white px-4 text-sm font-medium text-marca-800" type="submit">Filtrar</button></form>
    <Tarjeta className="overflow-hidden"><div className="tabla-scroll"><table className="w-full min-w-[860px] text-sm"><thead><tr className="border-b border-neutro-200 text-left">{["Pregunta", "Cargo", "Competencia", "Uso", "Estado", "Acciones"].map((h) => <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-neutro-500">{h}</th>)}</tr></thead><tbody className="divide-y divide-neutro-100">{preguntas.map((pregunta) => <tr key={pregunta.id}><td className="max-w-md px-5 py-4"><p className="line-clamp-2 font-medium text-marca-900">{pregunta.enunciado}</p><p className="mt-1 text-xs text-neutro-500">Dificultad {pregunta.dificultad}</p></td><td className="px-5 py-4 text-neutro-600">{pregunta.cargo.nombre}</td><td className="px-5 py-4 text-neutro-600">{pregunta.competencia}</td><td className="px-5 py-4 text-neutro-600">{pregunta.uso}</td><td className="px-5 py-4"><Insignia tono={pregunta.activa ? "exito" : "neutro"}>{pregunta.activa ? "Activa" : "Inactiva"}</Insignia></td><td className="px-5 py-4"><div className="flex gap-3"><Link href={`/admin/preguntas/${pregunta.id}`} className="font-medium text-marca-700 hover:underline">Editar</Link><form action={alternarPregunta}><input type="hidden" name="id" value={pregunta.id} /><button type="submit" className="text-sm font-medium text-neutro-600 hover:text-marca-700">{pregunta.activa ? "Desactivar" : "Activar"}</button></form></div></td></tr>)}</tbody></table></div></Tarjeta>
  </>;
}
