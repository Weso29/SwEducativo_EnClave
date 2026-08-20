import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Insignia, Tarjeta } from "@/components/ui";
import { formatoFechaCorta } from "@/lib/utils";

export const metadata: Metadata = { title: "Certificados · Administración" };
export const dynamic = "force-dynamic";
export default async function AdminCertificados() {
  const certificados = await db.certificado.findMany({ include: { user: { select: { email: true } } }, orderBy: { emitidoEn: "desc" } });
  return <><EncabezadoPagina sobretitulo="Trazabilidad" titulo="Certificados" descripcion="Registro auditable con acceso al diploma y a la verificación pública." />
    <Tarjeta className="overflow-hidden"><div className="tabla-scroll"><table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b border-neutro-200 text-left">{["Participante", "Programa", "Código", "Emisión", "Horas", "Acciones"].map((h) => <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-neutro-500">{h}</th>)}</tr></thead><tbody className="divide-y divide-neutro-100">{certificados.map((certificado) => <tr key={certificado.id}><td className="px-5 py-4"><p className="font-medium text-marca-900">{certificado.nombreParticipante}</p><p className="text-xs text-neutro-500">{certificado.user.email}</p></td><td className="px-5 py-4 text-neutro-600">{certificado.nombrePrograma}</td><td className="px-5 py-4"><Insignia tono="marca">{certificado.codigo}</Insignia></td><td className="px-5 py-4 text-neutro-600">{formatoFechaCorta(certificado.emitidoEn)}</td><td className="px-5 py-4 text-neutro-600">{certificado.horas}</td><td className="px-5 py-4"><div className="flex gap-3"><Link className="font-medium text-marca-700 hover:underline" href={`/certificados/${certificado.codigo}`}>Diploma</Link><Link className="text-neutro-600 hover:underline" href={`/verificar/${certificado.codigo}`}>Verificar</Link></div></td></tr>)}</tbody></table></div>{certificados.length === 0 ? <p className="p-8 text-center text-sm text-neutro-500">Aún no hay certificados emitidos.</p> : null}</Tarjeta>
  </>;
}
