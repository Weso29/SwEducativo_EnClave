import { describe, expect, it } from "vitest";
import {
  calcularDesempenoPonderado,
  calcularIPC,
  clasificarIPC,
  separarFortalezasYBrechas,
  INTENTOS_PARA_CONSISTENCIA_PLENA,
  PESOS_IPC,
  type ResultadoCompetencia,
} from "@/lib/ipc";
import { ipcSeed, calificarSeed } from "../../prisma/ayudas-calculo";

const COMPETENCIAS: ResultadoCompetencia[] = [
  { clave: "conocimientos", nombre: "Conocimientos", aciertos: 3, total: 4, pct: 75, peso: 0.35 },
  { clave: "razonamiento", nombre: "Razonamiento", aciertos: 1, total: 4, pct: 25, peso: 0.25 },
  { clave: "procesal", nombre: "Procesal", aciertos: 2, total: 4, pct: 50, peso: 0.2 },
  { clave: "etica", nombre: "Etica", aciertos: 4, total: 4, pct: 100, peso: 0.1 },
  { clave: "gestion", nombre: "Gestion", aciertos: 2, total: 4, pct: 50, peso: 0.1 },
];

describe("desempeno ponderado", () => {
  it("pondera por el peso de cada competencia", () => {
    // 75*.35 + 25*.25 + 50*.2 + 100*.1 + 50*.1 = 57.5
    expect(calcularDesempenoPonderado(COMPETENCIAS)).toBeCloseTo(57.5, 5);
  });

  it("normaliza pesos que no suman 1", () => {
    const dobles = COMPETENCIAS.map((c) => ({ ...c, peso: c.peso * 2 }));
    expect(calcularDesempenoPonderado(dobles)).toBeCloseTo(57.5, 5);
  });

  it("cae a promedio simple cuando no hay pesos utiles", () => {
    const sinPeso = COMPETENCIAS.map((c) => ({ ...c, peso: 0 }));
    expect(calcularDesempenoPonderado(sinPeso)).toBeCloseTo(60, 5);
  });

  it("devuelve 0 sin competencias en vez de NaN", () => {
    expect(calcularDesempenoPonderado([])).toBe(0);
  });
});

describe("calculo del IPC", () => {
  it("combina los tres factores con sus pesos documentados", () => {
    const detalle = calcularIPC({
      competencias: COMPETENCIAS,
      coberturaFormativa: 40,
      intentosRealizados: 1,
    });

    const esperado = Math.round(
      PESOS_IPC.desempeno * 57.5 + PESOS_IPC.cobertura * 40 + PESOS_IPC.consistencia * 20,
    );

    expect(detalle.ipc).toBe(esperado);
    expect(detalle.desempeno).toBe(58);
    expect(detalle.cobertura).toBe(40);
    expect(detalle.consistencia).toBe(20);
  });

  it("es determinista: la misma entrada da siempre el mismo indice", () => {
    const entrada = {
      competencias: COMPETENCIAS,
      coberturaFormativa: 40,
      intentosRealizados: 2,
    };
    expect(calcularIPC(entrada).ipc).toBe(calcularIPC(entrada).ipc);
  });

  it("satura la consistencia a los cinco intentos", () => {
    const base = { competencias: COMPETENCIAS, coberturaFormativa: 50 };
    const cinco = calcularIPC({
      ...base,
      intentosRealizados: INTENTOS_PARA_CONSISTENCIA_PLENA,
    });
    const veinte = calcularIPC({ ...base, intentosRealizados: 20 });

    expect(cinco.consistencia).toBe(100);
    expect(veinte.ipc).toBe(cinco.ipc);
  });

  it("acota el resultado al rango 0-100", () => {
    const perfecto = calcularIPC({
      competencias: COMPETENCIAS.map((c) => ({ ...c, pct: 100 })),
      coberturaFormativa: 100,
      intentosRealizados: 10,
    });
    const nulo = calcularIPC({
      competencias: COMPETENCIAS.map((c) => ({ ...c, pct: 0 })),
      coberturaFormativa: 0,
      intentosRealizados: 0,
    });

    expect(perfecto.ipc).toBe(100);
    expect(nulo.ipc).toBe(0);
  });

  it("no rompe cuando el usuario no tiene formacion ni intentos", () => {
    const detalle = calcularIPC({
      competencias: [],
      coberturaFormativa: 0,
      intentosRealizados: 0,
    });
    expect(detalle.ipc).toBe(0);
    expect(detalle.nivel).toBe("inicial");
  });
});

describe("niveles del IPC", () => {
  it.each([
    [0, "inicial"],
    [44, "inicial"],
    [45, "en-desarrollo"],
    [64, "en-desarrollo"],
    [65, "competitivo"],
    [79, "competitivo"],
    [80, "optimo"],
    [100, "optimo"],
  ])("clasifica %i como %s", (valor, nivel) => {
    expect(clasificarIPC(valor).nivel).toBe(nivel);
  });
});

describe("fortalezas y brechas", () => {
  it("separa por umbral y ordena por desempeno", () => {
    const { fortalezas, brechas } = separarFortalezasYBrechas(COMPETENCIAS);

    expect(fortalezas[0].clave).toBe("etica");
    expect(brechas[0].clave).toBe("razonamiento");
    expect(brechas.map((b) => b.pct)).toEqual([...brechas.map((b) => b.pct)].sort((a, b) => a - b));
  });

  it("nunca deja la pantalla de resultados vacia", () => {
    const uniforme = COMPETENCIAS.map((c) => ({ ...c, pct: 65 }));
    const { fortalezas, brechas } = separarFortalezasYBrechas(uniforme);

    expect(fortalezas.length).toBeGreaterThan(0);
    expect(brechas.length).toBeGreaterThan(0);
  });
});

describe("paridad entre la formula de la app y la del seed", () => {
  it("ipcSeed reproduce exactamente calcularIPC", () => {
    for (const cobertura of [0, 40, 100]) {
      for (const intentos of [0, 1, 3, 5, 9]) {
        const app = calcularIPC({
          competencias: COMPETENCIAS,
          coberturaFormativa: cobertura,
          intentosRealizados: intentos,
        }).ipc;
        const seed = ipcSeed(COMPETENCIAS, cobertura, intentos);
        expect(seed).toBe(app);
      }
    }
  });

  it("calificarSeed produce los mismos porcentajes que la app", () => {
    const preguntas = [
      { id: "1", competencia: "conocimientos", respuesta: "a" },
      { id: "2", competencia: "conocimientos", respuesta: "b" },
      { id: "3", competencia: "razonamiento", respuesta: "c" },
    ];
    const respuestas = [
      { preguntaId: "1", opcionId: "a" },
      { preguntaId: "2", opcionId: "d" },
      { preguntaId: "3", opcionId: "c" },
    ];

    const resultado = calificarSeed(preguntas, respuestas);
    expect(resultado.correctas).toBe(2);
    expect(resultado.puntaje).toBe(67);

    const conocimientos = resultado.porCompetencia.find(
      (c) => c.clave === "conocimientos",
    );
    expect(conocimientos?.pct).toBe(50);
  });
});
