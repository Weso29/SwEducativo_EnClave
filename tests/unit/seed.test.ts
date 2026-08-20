import { describe, expect, it } from "vitest";
import { EXPERTOS } from "../../prisma/contenido/expertos";
import { PROGRAMAS } from "../../prisma/contenido/programas";
import { CURSO_IA } from "../../prisma/contenido/curso-ia";
import { ENTIDADES } from "../../prisma/contenido/concursos";
import { PUBLICACIONES } from "../../prisma/contenido/observatorio";
import { FRAGMENTOS } from "../../prisma/contenido/conocimiento";

/**
 * Estas pruebas protegen los minimos que hacen que la demo no se vea vacia.
 * Si alguien recorta el seed, aqui se entera antes de la demostracion.
 */

describe("minimos del contenido de demostracion", () => {
  it("hay al menos 6 productos formativos", () => {
    expect(PROGRAMAS.length).toBeGreaterThanOrEqual(6);
  });

  it("hay al menos 4 expertos", () => {
    expect(EXPERTOS.length).toBeGreaterThanOrEqual(4);
  });

  it("hay al menos 8 publicaciones del Observatorio", () => {
    expect(PUBLICACIONES.length).toBeGreaterThanOrEqual(8);
  });

  it("hay al menos 20 preguntas entre todos los cargos", () => {
    const total = ENTIDADES.flatMap((e) =>
      e.convocatorias.flatMap((c) => c.cargos.flatMap((g) => g.preguntas)),
    ).length;
    expect(total).toBeGreaterThanOrEqual(20);
  });

  it("el catalogo cubre los cinco tipos de producto", () => {
    const tipos = new Set(PROGRAMAS.map((p) => p.tipo));
    expect([...tipos].sort()).toEqual([
      "concurso",
      "curso",
      "diplomado",
      "masterclass",
      "ruta",
    ]);
  });

  it("hay contenido gratuito y de pago", () => {
    expect(PROGRAMAS.some((p) => p.gratuito)).toBe(true);
    expect(PROGRAMAS.some((p) => !p.gratuito && p.precioCOP > 0)).toBe(true);
  });
});

describe("integridad referencial del seed", () => {
  it("cada programa apunta a un experto existente", () => {
    const slugs = new Set(EXPERTOS.map((e) => e.slug));
    for (const p of PROGRAMAS) {
      expect(slugs, `programa ${p.slug}`).toContain(p.expertoSlug);
    }
  });

  it("los slugs de programa son unicos", () => {
    const slugs = PROGRAMAS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("el curso completo corresponde a un programa del catalogo", () => {
    expect(PROGRAMAS.some((p) => p.slug === CURSO_IA.programaSlug)).toBe(true);
  });
});

describe("curso de demostracion", () => {
  it("tiene estructura navegable completa", () => {
    const items = CURSO_IA.secciones.flatMap((s) => s.items);
    const tipos = new Set(items.map((i) => i.tipo));

    expect(CURSO_IA.secciones.length).toBeGreaterThanOrEqual(3);
    expect(items.length).toBeGreaterThanOrEqual(8);
    // El recorrido comercial exige poder mostrar los cinco formatos.
    for (const tipo of ["leccion", "video", "lectura", "actividad", "cuestionario"]) {
      expect(tipos, `falta un modulo de tipo ${tipo}`).toContain(tipo);
    }
  });

  it("los slugs de modulo son unicos", () => {
    const slugs = CURSO_IA.secciones.flatMap((s) => s.items.map((i) => i.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("el cuestionario final tiene respuestas validas y explicacion", () => {
    const cuestionario = CURSO_IA.secciones
      .flatMap((s) => s.items)
      .find((i) => i.tipo === "cuestionario");

    const preguntas = (cuestionario?.contenido.preguntas ?? []) as {
      opciones: { id: string }[];
      respuesta: string;
      explicacion: string;
    }[];

    expect(preguntas.length).toBeGreaterThanOrEqual(5);
    for (const p of preguntas) {
      expect(p.opciones.map((o) => o.id)).toContain(p.respuesta);
      expect(p.explicacion.length).toBeGreaterThan(30);
    }
  });
});

describe("banco de preguntas de concursos", () => {
  const cargos = ENTIDADES.flatMap((e) =>
    e.convocatorias.flatMap((c) => c.cargos),
  );

  it("cada pregunta tiene una respuesta que existe entre sus opciones", () => {
    for (const cargo of cargos) {
      for (const p of cargo.preguntas) {
        expect(
          p.opciones.map((o) => o.id),
          `cargo ${cargo.slug}: ${p.enunciado.slice(0, 40)}`,
        ).toContain(p.respuesta);
      }
    }
  });

  it("cada pregunta declara una competencia del perfil de su cargo", () => {
    for (const cargo of cargos) {
      const claves = new Set(cargo.competencias.map((c) => c.clave));
      for (const p of cargo.preguntas) {
        expect(claves, `cargo ${cargo.slug}`).toContain(p.competencia);
      }
    }
  });

  it("los pesos de competencia de cada cargo suman 1", () => {
    for (const cargo of cargos) {
      const suma = cargo.competencias.reduce((s, c) => s + c.peso, 0);
      expect(suma, `cargo ${cargo.slug}`).toBeCloseTo(1, 5);
    }
  });

  it("todas las competencias tienen al menos dos preguntas", () => {
    for (const cargo of cargos) {
      for (const competencia of cargo.competencias) {
        const cuantas = cargo.preguntas.filter(
          (p) => p.competencia === competencia.clave,
        ).length;
        expect(
          cuantas,
          `cargo ${cargo.slug}, competencia ${competencia.clave}`,
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("cada pregunta explica la respuesta", () => {
    for (const cargo of cargos) {
      for (const p of cargo.preguntas) {
        expect(p.explicacion.length).toBeGreaterThan(40);
      }
    }
  });
});

describe("trazabilidad del contenido de demostracion", () => {
  it("toda publicacion declara una fuente", () => {
    for (const p of PUBLICACIONES) {
      expect(p.fuente.length).toBeGreaterThan(0);
    }
  });

  it("los fragmentos de Justic-IA declaran su referencia y palabras clave", () => {
    expect(FRAGMENTOS.length).toBeGreaterThanOrEqual(8);
    for (const f of FRAGMENTOS) {
      expect(f.referencia.length).toBeGreaterThan(0);
      expect(f.palabras.length).toBeGreaterThanOrEqual(5);
      expect(["curso", "observatorio", "normativa"]).toContain(f.tipo);
    }
  });
});
