"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requerirAdmin } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";

export type EstadoAdmin = {
  error?: string;
  exito?: string;
};

const texto = (datos: FormData, campo: string) =>
  String(datos.get(campo) ?? "").trim();

const entero = (datos: FormData, campo: string, porDefecto = 0) => {
  const valor = Number(texto(datos, campo));
  return Number.isFinite(valor) ? Math.round(valor) : porDefecto;
};

const lista = (datos: FormData, campo: string) =>
  JSON.stringify(
    texto(datos, campo)
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
  );

const temario = (datos: FormData) =>
  JSON.stringify(
    texto(datos, "temario")
      .split("\n")
      .map((linea) => linea.trim())
      .filter(Boolean)
      .map((linea) => {
        const [titulo, detalle = ""] = linea.split("|").map((parte) => parte.trim());
        return {
          titulo,
          lecciones: detalle.split(";").map((leccion) => leccion.trim()).filter(Boolean),
        };
      }),
  );

const SLUG_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function errorPersistencia(error: unknown): EstadoAdmin {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return { error: "El slug ya está en uso. Elija uno diferente." };
  }
  console.error("Error en operación administrativa", error);
  return { error: "No fue posible guardar los cambios. Inténtelo de nuevo." };
}

export async function guardarPrograma(
  _previo: EstadoAdmin,
  datos: FormData,
): Promise<EstadoAdmin> {
  await requerirAdmin();

  const id = texto(datos, "id");
  const slug = texto(datos, "slug").toLowerCase();
  const titulo = texto(datos, "titulo");
  const resumen = texto(datos, "resumen");
  const descripcion = texto(datos, "descripcion");
  const expertoId = texto(datos, "expertoId");
  const intensidad = entero(datos, "intensidad");
  const duracionSemanas = entero(datos, "duracionSemanas");
  const precioCOP = entero(datos, "precioCOP");
  const certificaHoras = entero(datos, "certificaHoras");

  if (!titulo || !slug || !resumen || !descripcion || !expertoId) {
    return { error: "Complete el título, slug, resumen, descripción y experto." };
  }
  if (!SLUG_VALIDO.test(slug)) {
    return { error: "El slug solo admite minúsculas, números y guiones." };
  }
  if ([intensidad, duracionSemanas, precioCOP, certificaHoras].some((n) => n < 0)) {
    return { error: "Las cifras del programa no pueden ser negativas." };
  }
  if (!(await db.experto.findUnique({ where: { id: expertoId }, select: { id: true } }))) {
    return { error: "Seleccione un experto válido." };
  }

  const data = {
    slug,
    titulo,
    resumen,
    descripcion,
    tipo: texto(datos, "tipo") || "curso",
    area: texto(datos, "area") || "Derecho",
    modalidad: texto(datos, "modalidad") || "Virtual",
    nivel: texto(datos, "nivel") || "Intermedio",
    intensidad,
    duracionSemanas,
    precioCOP,
    gratuito: datos.get("gratuito") === "on",
    destacado: datos.get("destacado") === "on",
    imagenTono: texto(datos, "imagenTono") || "marca",
    imagenUrl: texto(datos, "imagenUrl") || null,
    orden: entero(datos, "orden"),
    temario: temario(datos),
    resultados: lista(datos, "resultados"),
    requisitos: lista(datos, "requisitos"),
    dirigidoA: lista(datos, "dirigidoA"),
    certificaHoras,
    publicado: datos.get("publicado") === "on",
    expertoId,
  };

  try {
    const programa = id
      ? await db.programa.update({ where: { id }, data })
      : await db.programa.create({ data });
    revalidatePath("/admin");
    revalidatePath("/admin/programas");
    revalidatePath("/programas");
    revalidatePath(`/programas/${programa.slug}`);
    redirect(`/admin/programas/${programa.id}?guardado=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return errorPersistencia(error);
  }
}

export async function alternarPrograma(datos: FormData): Promise<void> {
  await requerirAdmin();
  const id = texto(datos, "id");
  const programa = await db.programa.findUnique({ where: { id }, select: { publicado: true, slug: true } });
  if (!programa) return;
  await db.programa.update({ where: { id }, data: { publicado: !programa.publicado } });
  revalidatePath("/admin/programas");
  revalidatePath("/programas");
  revalidatePath(`/programas/${programa.slug}`);
}

export async function guardarExperto(
  _previo: EstadoAdmin,
  datos: FormData,
): Promise<EstadoAdmin> {
  await requerirAdmin();
  const id = texto(datos, "id");
  const slug = texto(datos, "slug").toLowerCase();
  const nombre = texto(datos, "nombre");
  const titulo = texto(datos, "titulo");
  const bio = texto(datos, "bio");
  if (!nombre || !titulo || !bio || !slug) {
    return { error: "Complete el nombre, cargo, biografía y slug." };
  }
  if (!SLUG_VALIDO.test(slug)) {
    return { error: "El slug solo admite minúsculas, números y guiones." };
  }
  const iniciales =
    texto(datos, "iniciales").toUpperCase() ||
    nombre.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
  const data = {
    slug,
    nombre,
    titulo,
    bio,
    areas: lista(datos, "areas"),
    iniciales,
    activo: datos.get("activo") === "on",
    fotoUrl: texto(datos, "fotoUrl") || null,
    enlaceUrl: texto(datos, "enlaceUrl") || null,
  };
  try {
    const experto = id
      ? await db.experto.update({ where: { id }, data })
      : await db.experto.create({ data });
    revalidatePath("/admin/expertos");
    revalidatePath("/programas");
    redirect(`/admin/expertos/${experto.id}?guardado=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return errorPersistencia(error);
  }
}

export async function alternarExperto(datos: FormData): Promise<void> {
  await requerirAdmin();
  const id = texto(datos, "id");
  const experto = await db.experto.findUnique({ where: { id }, select: { activo: true } });
  if (!experto) return;
  await db.experto.update({ where: { id }, data: { activo: !experto.activo } });
  revalidatePath("/admin/expertos");
}

export async function guardarPublicacion(
  _previo: EstadoAdmin,
  datos: FormData,
): Promise<EstadoAdmin> {
  await requerirAdmin();
  const id = texto(datos, "id");
  const slug = texto(datos, "slug").toLowerCase();
  const titulo = texto(datos, "titulo");
  const resumen = texto(datos, "resumen");
  const cuerpo = texto(datos, "cuerpo");
  const fuente = texto(datos, "fuente");
  if (!titulo || !slug || !resumen || !cuerpo || !fuente) {
    return { error: "Complete título, slug, resumen, contenido y fuente." };
  }
  if (!SLUG_VALIDO.test(slug)) {
    return { error: "El slug solo admite minúsculas, números y guiones." };
  }
  const fecha = texto(datos, "publicadoEn");
  const publicadoEn = fecha ? new Date(`${fecha}T12:00:00`) : new Date();
  if (Number.isNaN(publicadoEn.getTime())) return { error: "Indique una fecha válida." };
  const data = {
    slug,
    titulo,
    resumen,
    cuerpo,
    categoria: texto(datos, "categoria") || "Actualidad jurídica",
    etiquetas: lista(datos, "etiquetas"),
    fuente,
    urlFuente: texto(datos, "urlFuente") || null,
    esDemo: datos.get("esDemo") === "on",
    destacada: datos.get("destacada") === "on",
    publicada: datos.get("publicada") === "on",
    publicadoEn,
  };
  try {
    const publicacion = id
      ? await db.publicacion.update({ where: { id }, data })
      : await db.publicacion.create({ data });
    revalidatePath("/admin/observatorio");
    revalidatePath("/observatorio");
    revalidatePath(`/observatorio/${publicacion.slug}`);
    redirect(`/admin/observatorio/${publicacion.id}?guardado=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return errorPersistencia(error);
  }
}

export async function alternarPublicacion(datos: FormData): Promise<void> {
  await requerirAdmin();
  const id = texto(datos, "id");
  const publicacion = await db.publicacion.findUnique({ where: { id }, select: { publicada: true, slug: true } });
  if (!publicacion) return;
  await db.publicacion.update({ where: { id }, data: { publicada: !publicacion.publicada } });
  revalidatePath("/admin/observatorio");
  revalidatePath("/observatorio");
  revalidatePath(`/observatorio/${publicacion.slug}`);
}

export async function guardarPregunta(
  _previo: EstadoAdmin,
  datos: FormData,
): Promise<EstadoAdmin> {
  await requerirAdmin();
  const id = texto(datos, "id");
  const cargoId = texto(datos, "cargoId");
  const enunciado = texto(datos, "enunciado");
  const explicacion = texto(datos, "explicacion");
  const opciones = ["a", "b", "c", "d"].map((opcion) => ({
    id: opcion,
    texto: texto(datos, `opcion_${opcion}`),
  }));
  if (!cargoId || !enunciado || !explicacion || opciones.some((opcion) => !opcion.texto)) {
    return { error: "Complete el cargo, enunciado, explicación y las cuatro opciones." };
  }
  if (!(await db.cargo.findUnique({ where: { id: cargoId }, select: { id: true } }))) {
    return { error: "Seleccione un cargo válido." };
  }
  const respuesta = texto(datos, "respuesta");
  if (!opciones.some((opcion) => opcion.id === respuesta)) {
    return { error: "Seleccione la respuesta correcta." };
  }
  const data = {
    cargoId,
    uso: texto(datos, "uso") || "ambos",
    competencia: texto(datos, "competencia") || "Conocimientos jurídicos",
    enunciado,
    opciones: JSON.stringify(opciones),
    respuesta,
    explicacion,
    dificultad: texto(datos, "dificultad") || "media",
    fuenteDemo: texto(datos, "fuenteDemo") || "Contenido pedagógico ENCLAVE",
    activa: datos.get("activa") === "on",
  };
  try {
    const pregunta = id
      ? await db.pregunta.update({ where: { id }, data })
      : await db.pregunta.create({ data });
    revalidatePath("/admin/preguntas");
    revalidatePath("/ruta-al-cargo");
    revalidatePath("/simulacro");
    redirect(`/admin/preguntas/${pregunta.id}?guardado=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return errorPersistencia(error);
  }
}

export async function alternarPregunta(datos: FormData): Promise<void> {
  await requerirAdmin();
  const id = texto(datos, "id");
  const pregunta = await db.pregunta.findUnique({ where: { id }, select: { activa: true } });
  if (!pregunta) return;
  await db.pregunta.update({ where: { id }, data: { activa: !pregunta.activa } });
  revalidatePath("/admin/preguntas");
  revalidatePath("/ruta-al-cargo");
  revalidatePath("/simulacro");
}

export async function matricularUsuario(
  _previo: EstadoAdmin,
  datos: FormData,
): Promise<EstadoAdmin> {
  await requerirAdmin();
  const userId = texto(datos, "userId");
  const programaId = texto(datos, "programaId");
  if (!userId || !programaId) return { error: "Seleccione un usuario y un programa." };
  const [usuario, programa] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { id: true } }),
    db.programa.findUnique({ where: { id: programaId }, select: { id: true } }),
  ]);
  if (!usuario || !programa) return { error: "El usuario o programa ya no existe." };
  await obtenerLms().matricular(userId, programaId, "admin");
  revalidatePath("/admin");
  revalidatePath("/admin/usuarios");
  return { exito: "Matrícula registrada correctamente." };
}
