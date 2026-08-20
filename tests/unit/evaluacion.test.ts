import { describe, expect, it } from "vitest";
import { areasRecomendadas, calificar } from "@/lib/evaluacion";
import { seleccionarPreguntas } from "@/lib/concursos";
import type { Competencia } from "@/lib/ipc";

const COMPETENCIAS: Competencia[] = [
  { clave: "conocimientos", nombre: "Conocimientos juridicos generales", peso: 0.35 },
  { clave: "razonamiento", nombre: "Razonamiento juridico", peso: 0.25 },
  { clave: "procesal", nombre: "Derecho procesal", peso: 0.2 },
  { clave: "etica", nombre: "Etica judicial", peso: 0.1 },
  { clave: "gestion", nombre: "Gestion judicial", peso: 0.1 },
];

const PREGUNTAS = [
  { id: "p1", competencia: "conocimientos", respuesta: "a" },
  { id: "p2", competencia: "conocimientos", respuesta: "b" },
  { id: "p3", competencia: "razonamiento", respuesta: "c" },
  { id: "p4", competencia: "razonamiento", respuesta: "a" },
  { id: "p5", competencia: "procesal", respuesta: "d" },
];

describe("calificacion", () => {
  it("cuenta aciertos y calcula el puntaje global", () => {
    const resultado = calificar(
      PREGUNTAS,
      [
        { preguntaId: "p1", opcionId: "a" },
        { preguntaId: "p2", opcionId: "b" },
        { preguntaId: "p3", opcionId: "x" },
        { preguntaId: "p4", opcionId: "a" },
        { preguntaId: "p5", opcionId: "d" },
      ],
      COMPETENCIAS,
    );

    expect(resultado.correctas).toBe(4);
    expect(resultado.total).toBe(5);
    expect(resultado.puntaje).toBe(80);
  });

  it("trata las preguntas sin responder como incorrectas", () => {
    const resultado = calificar(
      PREGUNTAS,
      [{ preguntaId: "p1", opcionId: "a" }],
      COMPETENCIAS,
    );

    expect(resultado.correctas).toBe(1);
    expect(resultado.total).toBe(5);
    expect(resultado.puntaje).toBe(20);
  });

  it("desglosa el resultado por competencia con su peso", () => {
    const resultado = calificar(
      PREGUNTAS,
      [
        { preguntaId: "p1", opcionId: "a" },
        { preguntaId: "p2", opcionId: "z" },
        { preguntaId: "p3", opcionId: "c" },
        { preguntaId: "p4", opcionId: "a" },
        { preguntaId: "p5", opcionId: "z" },
      ],
      COMPETENCIAS,
    );

    const conocimientos = resultado.porCompetencia.find(
      (c) => c.clave === "conocimientos",
    );
    expect(conocimientos).toMatchObject({ aciertos: 1, total: 2, pct: 50, peso: 0.35 });

    const razonamiento = resultado.porCompetencia.find(
      (c) => c.clave === "razonamiento",
    );
    expect(razonamiento).toMatchObject({ aciertos: 2, total: 2, pct: 100 });
  });

  it("ordena las competencias por peso de forma estable", () => {
    const resultado = calificar(PREGUNTAS, [], COMPETENCIAS);
    const pesos = resultado.porCompetencia.map((c) => c.peso);
    expect(pesos).toEqual([...pesos].sort((a, b) => b - a));
  });

  it("no divide por cero sin preguntas", () => {
    const resultado = calificar([], [], COMPETENCIAS);
    expect(resultado.puntaje).toBe(0);
    expect(resultado.porCompetencia).toEqual([]);
  });
});

describe("recomendacion de estudio", () => {
  it("devuelve las competencias por debajo del umbral, de peor a mejor", () => {
    const resultado = calificar(
      PREGUNTAS,
      [
        { preguntaId: "p1", opcionId: "a" },
        { preguntaId: "p2", opcionId: "b" },
        { preguntaId: "p3", opcionId: "x" },
        { preguntaId: "p4", opcionId: "x" },
        { preguntaId: "p5", opcionId: "x" },
      ],
      COMPETENCIAS,
    );

    const areas = areasRecomendadas(resultado.porCompetencia);
    expect(areas[0]).toBe("Razonamiento juridico");
    expect(areas).not.toContain("Conocimientos juridicos generales");
  });
});

describe("seleccion equilibrada de preguntas", () => {
  // Banco desequilibrado a proposito: si se tomara en orden, las ultimas
  // competencias no apareceran nunca.
  const banco = [
    ...Array.from({ length: 8 }, (_, i) => ({
      id: `c${i}`,
      competencia: "conocimientos",
    })),
    ...Array.from({ length: 6 }, (_, i) => ({
      id: `r${i}`,
      competencia: "razonamiento",
    })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, competencia: "procesal" })),
    { id: "e0", competencia: "etica" },
    { id: "e1", competencia: "etica" },
    { id: "g0", competencia: "gestion" },
    { id: "g1", competencia: "gestion" },
  ];

  it("cubre todas las competencias del cargo", () => {
    const seleccion = seleccionarPreguntas(banco, COMPETENCIAS, 12);
    const cubiertas = new Set(seleccion.map((p) => p.competencia));

    expect(seleccion).toHaveLength(12);
    expect(cubiertas.size).toBe(5);
  });

  it("es determinista", () => {
    const a = seleccionarPreguntas(banco, COMPETENCIAS, 12).map((p) => p.id);
    const b = seleccionarPreguntas(banco, COMPETENCIAS, 12).map((p) => p.id);
    expect(a).toEqual(b);
  });

  it("empieza por las competencias de mayor peso", () => {
    const seleccion = seleccionarPreguntas(banco, COMPETENCIAS, 5);
    expect(seleccion[0].competencia).toBe("conocimientos");
    expect(seleccion[1].competencia).toBe("razonamiento");
    expect(seleccion[2].competencia).toBe("procesal");
  });

  it("devuelve el banco completo si pide mas de lo que hay", () => {
    expect(seleccionarPreguntas(banco, COMPETENCIAS, 500)).toHaveLength(banco.length);
  });

  it("no entra en bucle cuando el banco se agota antes de la cantidad", () => {
    const corto = [
      { id: "a", competencia: "etica" },
      { id: "b", competencia: "gestion" },
    ];
    expect(seleccionarPreguntas(corto, COMPETENCIAS, 10)).toHaveLength(2);
  });
});
