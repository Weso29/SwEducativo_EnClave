import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioCheckout } from "@/components/comercio/FormularioCheckout";

export const metadata: Metadata = { title: "Matricula" };
export const dynamic = "force-dynamic";

export default async function PaginaCheckout({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const usuario = await requerirUsuario();

  const programa = await db.programa.findUnique({
    where: { slug },
    include: { experto: { select: { nombre: true } }, curso: { select: { id: true } } },
  });
  if (!programa || !programa.publicado) notFound();

  // No se redirige cuando ya hay matricula: tras un pago exitoso la accion
  // revalida esta ruta, y un redirect aqui sacaria al comprador de la pantalla
  // de confirmacion antes de que pueda ver su referencia. El estado se pasa al
  // formulario, que decide que mostrar.
  const lms = obtenerLms();
  const yaMatriculado = await lms.estaMatriculado(usuario.id, programa.id);

  return (
    <>
      <EncabezadoPagina
        volver={{ href: `/programas/${slug}`, etiqueta: "Volver a la ficha" }}
        sobretitulo="Matricula"
        titulo={programa.gratuito ? "Confirmar inscripcion" : "Finalizar matricula"}
      />

      <FormularioCheckout
        programa={{
          slug: programa.slug,
          titulo: programa.titulo,
          resumen: programa.resumen,
          precioCOP: programa.precioCOP,
          gratuito: programa.gratuito,
          intensidad: programa.intensidad,
          modalidad: programa.modalidad,
          certificaHoras: programa.certificaHoras,
          experto: programa.experto.nombre,
          tieneCurso: Boolean(programa.curso),
        }}
        yaMatriculado={yaMatriculado}
        comprador={{
          nombre: `${usuario.nombre} ${usuario.apellido}`,
          email: usuario.email,
        }}
      />
    </>
  );
}
