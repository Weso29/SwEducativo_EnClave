import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { obtenerProveedorIA } from "@/lib/ai";
import { obtenerLms } from "@/lib/lms";
import { obtenerProveedorPago } from "@/lib/pagos";

export const dynamic = "force-dynamic";

/**
 * Health check. Comprueba que la base responde y reporta que proveedores
 * estan activos, que es lo primero que se necesita saber al diagnosticar.
 *   GET /api/salud
 */
export async function GET() {
  const inicio = Date.now();

  try {
    const [programas, usuarios, publicaciones, preguntas] = await Promise.all([
      db.programa.count(),
      db.user.count(),
      db.publicacion.count(),
      db.pregunta.count(),
    ]);

    const semillaCargada = programas > 0 && usuarios > 0;

    return NextResponse.json(
      {
        estado: semillaCargada ? "ok" : "degradado",
        mensaje: semillaCargada
          ? "Servicio operativo."
          : "La base responde pero no tiene datos de demostracion. Ejecute: npm run seed",
        latenciaMs: Date.now() - inicio,
        baseDatos: { conectada: true, programas, usuarios, publicaciones, preguntas },
        proveedores: {
          lms: obtenerLms().nombre,
          ia: obtenerProveedorIA().nombre,
          pagos: obtenerProveedorPago().nombre,
        },
        version: process.env.npm_package_version ?? "0.1.0",
        marca: new Date().toISOString(),
      },
      { status: semillaCargada ? 200 : 503 },
    );
  } catch (error) {
    console.error("[salud] fallo la comprobacion:", error);
    return NextResponse.json(
      {
        estado: "error",
        mensaje:
          "No fue posible consultar la base de datos. Ejecute: npm run db:reset",
        latenciaMs: Date.now() - inicio,
        baseDatos: { conectada: false },
      },
      { status: 503 },
    );
  }
}
