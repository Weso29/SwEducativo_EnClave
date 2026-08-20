import { db } from "@/lib/db";
import { parseJSON } from "@/lib/utils";
import type {
  CursoLms,
  ItemLms,
  LmsProvider,
  ProgresoLms,
  SeccionLms,
} from "./provider";

/**
 * LocalLmsProvider
 * ---------------------------------------------------------------------------
 * Motor academico embebido: cursos, secciones, modulos, seguimiento de
 * finalizacion y calculo de progreso sobre la base de datos del prototipo.
 * Replica deliberadamente la forma de un curso Moodle (course -> section ->
 * module + completion) para que la migracion a MoodleLmsProvider sea directa.
 */
export class LocalLmsProvider implements LmsProvider {
  readonly nombre = "local";

  async obtenerCursoPorPrograma(programaSlug: string): Promise<CursoLms | null> {
    const programa = await db.programa.findUnique({
      where: { slug: programaSlug },
      include: {
        curso: {
          include: {
            secciones: {
              orderBy: { orden: "asc" },
              include: { items: { orderBy: { orden: "asc" } } },
            },
          },
        },
      },
    });

    if (!programa?.curso) return null;

    const secciones: SeccionLms[] = programa.curso.secciones.map((s) => ({
      id: s.id,
      titulo: s.titulo,
      resumen: s.resumen,
      orden: s.orden,
      items: s.items.map(
        (i): ItemLms => ({
          id: i.id,
          slug: i.slug,
          titulo: i.titulo,
          tipo: i.tipo as ItemLms["tipo"],
          duracionMin: i.duracionMin,
          orden: i.orden,
          obligatorio: i.obligatorio,
          contenido: parseJSON<unknown>(i.contenido, {}),
        }),
      ),
    }));

    return {
      id: programa.curso.id,
      programaId: programa.id,
      programaSlug: programa.slug,
      titulo: programa.titulo,
      bienvenida: programa.curso.bienvenida,
      objetivos: parseJSON<string[]>(programa.curso.objetivos, []),
      secciones,
    };
  }

  async obtenerProgreso(userId: string, cursoId: string): Promise<ProgresoLms> {
    const items = await db.itemCurso.findMany({
      where: { seccion: { cursoId } },
      orderBy: [{ seccion: { orden: "asc" } }, { orden: "asc" }],
      select: { id: true, slug: true, obligatorio: true },
    });

    const registros = await db.progresoItem.findMany({
      where: { userId, itemId: { in: items.map((i) => i.id) }, completado: true },
      select: { itemId: true },
    });

    const completados = new Set(registros.map((r) => r.itemId));
    const obligatorios = items.filter((i) => i.obligatorio);
    const totalItems = obligatorios.length || items.length;
    const hechos = (obligatorios.length ? obligatorios : items).filter((i) =>
      completados.has(i.id),
    ).length;

    const siguiente = items.find((i) => !completados.has(i.id));

    return {
      itemsCompletados: [...completados],
      totalItems,
      porcentaje: totalItems === 0 ? 0 : Math.round((hechos / totalItems) * 100),
      siguienteItemSlug: siguiente?.slug ?? null,
      completado: totalItems > 0 && hechos === totalItems,
    };
  }

  async marcarItem(
    userId: string,
    itemId: string,
    datos: { completado: boolean; puntaje?: number },
  ): Promise<void> {
    await db.progresoItem.upsert({
      where: { userId_itemId: { userId, itemId } },
      create: {
        userId,
        itemId,
        completado: datos.completado,
        puntaje: datos.puntaje ?? null,
      },
      update: {
        completado: datos.completado,
        puntaje: datos.puntaje ?? undefined,
        actualizadoEn: new Date(),
      },
    });

    await this.sincronizarMatricula(userId, itemId);
  }

  /**
   * Tras cada finalizacion se recalcula el porcentaje de la matricula para que
   * el dashboard y el catalogo lean un valor ya consolidado.
   */
  private async sincronizarMatricula(userId: string, itemId: string) {
    const item = await db.itemCurso.findUnique({
      where: { id: itemId },
      select: { seccion: { select: { curso: { select: { id: true, programaId: true } } } } },
    });
    if (!item) return;

    const { id: cursoId, programaId } = item.seccion.curso;
    const progreso = await this.obtenerProgreso(userId, cursoId);

    await db.matricula.updateMany({
      where: { userId, programaId },
      data: {
        progresoPct: progreso.porcentaje,
        estado: progreso.completado ? "completada" : "activa",
        completadoEn: progreso.completado ? new Date() : null,
      },
    });
  }

  async matricular(
    userId: string,
    programaId: string,
    origen: string,
  ): Promise<void> {
    await db.matricula.upsert({
      where: { userId_programaId: { userId, programaId } },
      create: { userId, programaId, origen },
      update: {},
    });
  }

  async estaMatriculado(userId: string, programaId: string): Promise<boolean> {
    const matricula = await db.matricula.findUnique({
      where: { userId_programaId: { userId, programaId } },
      select: { id: true },
    });
    return matricula !== null;
  }
}
