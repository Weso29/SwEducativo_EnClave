/**
 * Carga de datos de demostracion.
 *
 * Idempotente: borra el contenido sembrado antes de escribir, de modo que
 * `npm run seed` puede ejecutarse cuantas veces se quiera. La demo recien
 * instalada debe verse habitada, nunca vacia.
 */

import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";
import { EXPERTOS } from "./contenido/expertos";
import { PROGRAMAS } from "./contenido/programas";
import { CURSO_IA } from "./contenido/curso-ia";
import { ENTIDADES } from "./contenido/concursos";
import { PUBLICACIONES } from "./contenido/observatorio";
import { FRAGMENTOS } from "./contenido/conocimiento";

const db = new PrismaClient();

/** Mismo algoritmo que src/lib/auth/password.ts. */
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivada = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derivada}`;
}

const CLAVE_DEMO = "Enclave2026";

function hace(dias: number): Date {
  return new Date(Date.now() - dias * 86_400_000);
}

function log(mensaje: string) {
  console.log(`  ${mensaje}`);
}

async function limpiar() {
  // El orden respeta las dependencias que no tienen cascada garantizada.
  await db.mensaje.deleteMany();
  await db.conversacion.deleteMany();
  await db.publicacionGuardada.deleteMany();
  await db.certificado.deleteMany();
  await db.orden.deleteMany();
  await db.intentoSimulacro.deleteMany();
  await db.intentoDiagnostico.deleteMany();
  await db.progresoItem.deleteMany();
  await db.matricula.deleteMany();
  await db.itemCurso.deleteMany();
  await db.seccion.deleteMany();
  await db.curso.deleteMany();
  await db.pregunta.deleteMany();
  await db.cargo.deleteMany();
  await db.convocatoria.deleteMany();
  await db.entidad.deleteMany();
  await db.publicacion.deleteMany();
  await db.fragmentoConocimiento.deleteMany();
  await db.programa.deleteMany();
  await db.experto.deleteMany();
  await db.session.deleteMany();
  await db.tokenRecuperacion.deleteMany();
  await db.user.deleteMany();
}

async function main() {
  console.log("\nSembrando datos de demostracion de ENCLAVE Formacion\n");

  await limpiar();
  log("Base limpiada");

  // --------------------------------------------------------------- Usuarios
  const estudiante = await db.user.create({
    data: {
      email: "estudiante@enclave.co",
      passwordHash: hashPassword(CLAVE_DEMO),
      nombre: "Laura",
      apellido: "Gomez Herrera",
      rol: "estudiante",
      telefono: "+57 310 555 0142",
      ciudad: "Bogota D.C.",
      profesion: "Abogada litigante",
      bio: "Abogada con seis anos de ejercicio en derecho administrativo. Preparando el Concurso de Meritos 2026 para el cargo de Juez Municipal.",
      avatarColor: "marca",
    },
  });

  const admin = await db.user.create({
    data: {
      email: "admin@enclave.co",
      passwordHash: hashPassword(CLAVE_DEMO),
      nombre: "Andres",
      apellido: "Rojas Pineda",
      rol: "admin",
      ciudad: "Medellin",
      profesion: "Coordinador academico",
      bio: "Coordinacion academica de ENCLAVE Formacion.",
      avatarColor: "acento",
    },
  });
  log(`Usuarios: ${estudiante.email} (estudiante), ${admin.email} (admin)`);

  // --------------------------------------------------------------- Expertos
  const expertosPorSlug = new Map<string, string>();
  for (const e of EXPERTOS) {
    const creado = await db.experto.create({
      data: {
        slug: e.slug,
        nombre: e.nombre,
        titulo: e.titulo,
        bio: e.bio,
        areas: JSON.stringify(e.areas),
        iniciales: e.iniciales,
      },
    });
    expertosPorSlug.set(e.slug, creado.id);
  }
  log(`Expertos: ${EXPERTOS.length}`);

  // -------------------------------------------------------------- Programas
  const programasPorSlug = new Map<string, string>();
  for (const [orden, p] of PROGRAMAS.entries()) {
    const expertoId = expertosPorSlug.get(p.expertoSlug);
    if (!expertoId) throw new Error(`Experto no encontrado: ${p.expertoSlug}`);

    const creado = await db.programa.create({
      data: {
        slug: p.slug,
        titulo: p.titulo,
        resumen: p.resumen,
        descripcion: p.descripcion,
        tipo: p.tipo,
        area: p.area,
        modalidad: p.modalidad,
        nivel: p.nivel,
        intensidad: p.intensidad,
        duracionSemanas: p.duracionSemanas,
        precioCOP: p.precioCOP,
        gratuito: p.gratuito,
        destacado: p.destacado,
        imagenTono: p.imagenTono,
        orden,
        certificaHoras: p.certificaHoras,
        temario: JSON.stringify(p.temario),
        resultados: JSON.stringify(p.resultados),
        requisitos: JSON.stringify(p.requisitos),
        dirigidoA: JSON.stringify(p.dirigidoA),
        expertoId,
      },
    });
    programasPorSlug.set(p.slug, creado.id);
  }
  log(`Programas: ${PROGRAMAS.length}`);

  // ------------------------------------------------------------ Curso real
  const programaCursoId = programasPorSlug.get(CURSO_IA.programaSlug);
  if (!programaCursoId) throw new Error("Programa del curso no encontrado");

  const curso = await db.curso.create({
    data: {
      programaId: programaCursoId,
      bienvenida: CURSO_IA.bienvenida,
      objetivos: JSON.stringify(CURSO_IA.objetivos),
    },
  });

  const itemsCreados: { id: string; slug: string }[] = [];
  for (const [i, seccion] of CURSO_IA.secciones.entries()) {
    const seccionCreada = await db.seccion.create({
      data: {
        cursoId: curso.id,
        titulo: seccion.titulo,
        resumen: seccion.resumen,
        orden: i + 1,
      },
    });

    for (const [j, item] of seccion.items.entries()) {
      const creado = await db.itemCurso.create({
        data: {
          seccionId: seccionCreada.id,
          slug: item.slug,
          titulo: item.titulo,
          tipo: item.tipo,
          duracionMin: item.duracionMin,
          orden: j + 1,
          contenido: JSON.stringify(item.contenido),
          obligatorio: item.obligatorio ?? true,
        },
      });
      itemsCreados.push({ id: creado.id, slug: creado.slug });
    }
  }
  log(`Curso "${CURSO_IA.programaSlug}": ${CURSO_IA.secciones.length} secciones, ${itemsCreados.length} modulos`);

  // ------------------------------------------- Entidades, cargos, preguntas
  let totalPreguntas = 0;
  const cargosPorSlug = new Map<string, string>();

  for (const entidad of ENTIDADES) {
    const entidadCreada = await db.entidad.create({
      data: {
        slug: entidad.slug,
        nombre: entidad.nombre,
        sector: entidad.sector,
        descripcion: entidad.descripcion,
      },
    });

    for (const conv of entidad.convocatorias) {
      const convCreada = await db.convocatoria.create({
        data: {
          slug: conv.slug,
          nombre: conv.nombre,
          entidadId: entidadCreada.id,
          estado: conv.estado,
          descripcion: conv.descripcion,
          fechaCierre: new Date(conv.fechaCierre),
          vacantes: conv.vacantes,
        },
      });

      for (const cargo of conv.cargos) {
        const cargoCreado = await db.cargo.create({
          data: {
            slug: cargo.slug,
            nombre: cargo.nombre,
            convocatoriaId: convCreada.id,
            grado: cargo.grado,
            salarioCOP: cargo.salarioCOP,
            vacantes: cargo.vacantes,
            perfil: cargo.perfil,
            competencias: JSON.stringify(cargo.competencias),
          },
        });
        cargosPorSlug.set(cargo.slug, cargoCreado.id);

        for (const pregunta of cargo.preguntas) {
          await db.pregunta.create({
            data: {
              cargoId: cargoCreado.id,
              uso: pregunta.uso,
              competencia: pregunta.competencia,
              enunciado: pregunta.enunciado,
              opciones: JSON.stringify(pregunta.opciones),
              respuesta: pregunta.respuesta,
              explicacion: pregunta.explicacion,
              dificultad: pregunta.dificultad,
            },
          });
          totalPreguntas++;
        }
      }
    }
  }
  log(`Ruta al Cargo: ${ENTIDADES.length} entidades, ${cargosPorSlug.size} cargos, ${totalPreguntas} preguntas`);

  // ----------------------------------------------------------- Observatorio
  for (const pub of PUBLICACIONES) {
    await db.publicacion.create({
      data: {
        slug: pub.slug,
        titulo: pub.titulo,
        resumen: pub.resumen,
        cuerpo: pub.cuerpo,
        categoria: pub.categoria,
        etiquetas: JSON.stringify(pub.etiquetas),
        fuente: pub.fuente,
        esDemo: true,
        destacada: pub.destacada,
        publicadoEn: hace(pub.diasAtras),
      },
    });
  }
  log(`Observatorio: ${PUBLICACIONES.length} publicaciones`);

  // ------------------------------------------------- Conocimiento Justic-IA
  for (const f of FRAGMENTOS) {
    await db.fragmentoConocimiento.create({
      data: {
        titulo: f.titulo,
        referencia: f.referencia,
        tipo: f.tipo,
        palabras: JSON.stringify(f.palabras),
        contenido: f.contenido,
      },
    });
  }
  log(`Base de conocimiento Justic-IA: ${FRAGMENTOS.length} fragmentos`);

  // ------------------------------------------------- Estado del estudiante
  // Curso de IA en progreso: los cuatro primeros modulos completados.
  const idIA = programasPorSlug.get("fundamentos-ia-derecho")!;
  await db.matricula.create({
    data: {
      userId: estudiante.id,
      programaId: idIA,
      origen: "seed",
      creadoEn: hace(21),
    },
  });

  const completados = itemsCreados.slice(0, 4);
  for (const item of completados) {
    await db.progresoItem.create({
      data: {
        userId: estudiante.id,
        itemId: item.id,
        completado: true,
        actualizadoEn: hace(Math.max(1, 18 - itemsCreados.indexOf(item) * 4)),
      },
    });
  }
  const pctIA = Math.round((completados.length / itemsCreados.length) * 100);
  await db.matricula.updateMany({
    where: { userId: estudiante.id, programaId: idIA },
    data: { progresoPct: pctIA },
  });

  // Programa de concurso matriculado, aun sin avance registrado.
  await db.matricula.create({
    data: {
      userId: estudiante.id,
      programaId: programasPorSlug.get("preparacion-juez-municipal")!,
      origen: "seed",
      progresoPct: 0,
      creadoEn: hace(12),
    },
  });

  // Masterclass gratuita ya finalizada: sostiene el certificado emitido.
  const idPrueba = programasPorSlug.get("masterclass-prueba-electronica")!;
  await db.matricula.create({
    data: {
      userId: estudiante.id,
      programaId: idPrueba,
      origen: "gratuito",
      estado: "completada",
      progresoPct: 100,
      creadoEn: hace(45),
      completadoEn: hace(38),
    },
  });
  log(`Matriculas del estudiante: 3 (IA ${pctIA}%, concurso 0%, masterclass 100%)`);

  // --------------------------------------------------------- Certificado
  const programaPrueba = PROGRAMAS.find((p) => p.slug === "masterclass-prueba-electronica")!;
  const certificado = await db.certificado.create({
    data: {
      codigo: "ENC-2026-A7F3D9",
      userId: estudiante.id,
      programaId: idPrueba,
      horas: programaPrueba.certificaHoras,
      emitidoEn: hace(38),
      nombreParticipante: `${estudiante.nombre} ${estudiante.apellido}`,
      nombrePrograma: programaPrueba.titulo,
    },
  });
  log(`Certificado emitido: ${certificado.codigo}`);

  // --------------------------------------------- Historial de concursos
  const cargoJuez = cargosPorSlug.get("juez-municipal")!;
  const preguntasJuez = await db.pregunta.findMany({ where: { cargoId: cargoJuez } });

  // Diagnostico historico con desempeno desigual entre competencias, para que
  // la pantalla de resultados muestre fortalezas y brechas reales.
  const desempenoPorCompetencia: Record<string, number> = {
    conocimientos: 0.75,
    razonamiento: 0.45,
    procesal: 0.6,
    etica: 0.9,
    gestion: 0.5,
  };

  const { calificarSeed, ipcSeed, seleccionarPreguntasSeed } = await import(
    "./ayudas-calculo"
  );

  const preguntasDiag = seleccionarPreguntasSeed(
    preguntasJuez.filter((p) => p.uso === "ambos" || p.uso === "diagnostico"),
    12,
  );

  // Aciertos objetivo por competencia sobre las preguntas efectivamente
  // seleccionadas: se calcula primero cuantas toco a cada una y luego cuantas
  // debe acertar, para que la tasa se respete sea cual sea el reparto.
  const totalPorCompetencia = new Map<string, number>();
  for (const p of preguntasDiag) {
    totalPorCompetencia.set(
      p.competencia,
      (totalPorCompetencia.get(p.competencia) ?? 0) + 1,
    );
  }

  const aciertosObjetivo = new Map<string, number>();
  for (const [clave, total] of totalPorCompetencia) {
    const tasa = desempenoPorCompetencia[clave] ?? 0.5;
    aciertosObjetivo.set(clave, Math.round(tasa * total));
  }

  const respuestasDiag: { preguntaId: string; opcionId: string }[] = [];
  const acertadas = new Map<string, number>();

  for (const p of preguntasDiag) {
    const yaAcertadas = acertadas.get(p.competencia) ?? 0;
    const acierta = yaAcertadas < (aciertosObjetivo.get(p.competencia) ?? 0);
    if (acierta) acertadas.set(p.competencia, yaAcertadas + 1);

    const opciones = JSON.parse(p.opciones) as { id: string }[];
    const incorrecta = opciones.find((o) => o.id !== p.respuesta)!.id;
    respuestasDiag.push({
      preguntaId: p.id,
      opcionId: acierta ? p.respuesta : incorrecta,
    });
  }

  const resultadoDiag = calificarSeed(preguntasDiag, respuestasDiag);
  const ipcDiag = ipcSeed(resultadoDiag.porCompetencia, pctIA, 1);

  await db.intentoDiagnostico.create({
    data: {
      userId: estudiante.id,
      cargoId: cargoJuez,
      respuestas: JSON.stringify(respuestasDiag),
      puntaje: resultadoDiag.puntaje,
      ipc: ipcDiag,
      porCompetencia: JSON.stringify(resultadoDiag.porCompetencia),
      creadoEn: hace(10),
    },
  });

  // Simulacro historico con un desempeno algo mejor.
  const preguntasSim = seleccionarPreguntasSeed(preguntasJuez, 15);
  const respuestasSim = preguntasSim.map((p, i) => {
    const opciones = JSON.parse(p.opciones) as { id: string }[];
    const incorrecta = opciones.find((o) => o.id !== p.respuesta)!.id;
    return {
      preguntaId: p.id,
      opcionId: i % 3 === 2 ? incorrecta : p.respuesta,
    };
  });
  const resultadoSim = calificarSeed(preguntasSim, respuestasSim);

  await db.intentoSimulacro.create({
    data: {
      userId: estudiante.id,
      cargoId: cargoJuez,
      respuestas: JSON.stringify(respuestasSim),
      puntaje: resultadoSim.puntaje,
      correctas: resultadoSim.correctas,
      total: resultadoSim.total,
      segundosUsados: 968,
      porCompetencia: JSON.stringify(resultadoSim.porCompetencia),
      creadoEn: hace(4),
    },
  });
  log(`Historial de concursos: diagnostico ${resultadoDiag.puntaje}/100 (IPC ${ipcDiag}), simulacro ${resultadoSim.puntaje}/100`);

  // ----------------------------------------------- Publicaciones guardadas
  const guardar = await db.publicacion.findMany({
    where: { slug: { in: ["debida-diligencia-algoritmica-despachos", "concurso-meritos-rama-judicial-2026"] } },
  });
  for (const p of guardar) {
    await db.publicacionGuardada.create({
      data: { userId: estudiante.id, publicacionId: p.id },
    });
  }

  // ------------------------------------------------------ Orden historica
  await db.orden.create({
    data: {
      referencia: "ENC-20260706-4B1C7A",
      userId: estudiante.id,
      programaId: idIA,
      montoCOP: PROGRAMAS.find((p) => p.slug === "fundamentos-ia-derecho")!.precioCOP,
      estado: "pagada",
      proveedor: "demo",
      creadoEn: hace(21),
      pagadoEn: hace(21),
    },
  });

  console.log("\nSiembra completada.\n");
  console.log("  Credenciales de demostracion");
  console.log(`    Estudiante  estudiante@enclave.co / ${CLAVE_DEMO}`);
  console.log(`    Administrador  admin@enclave.co / ${CLAVE_DEMO}\n`);
}

main()
  .catch((e) => {
    console.error("\nFallo la siembra:\n", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
