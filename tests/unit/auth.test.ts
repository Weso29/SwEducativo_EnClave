import { describe, expect, it } from "vitest";
import {
  hashPassword,
  validarPassword,
  verificarPassword,
} from "@/lib/auth/password";

describe("hash de contrasenas", () => {
  it("acepta la contrasena correcta", () => {
    const hash = hashPassword("Enclave2026");
    expect(verificarPassword("Enclave2026", hash)).toBe(true);
  });

  it("rechaza una contrasena incorrecta", () => {
    const hash = hashPassword("Enclave2026");
    expect(verificarPassword("Enclave2027", hash)).toBe(false);
  });

  it("usa una sal distinta en cada hash", () => {
    expect(hashPassword("Enclave2026")).not.toBe(hashPassword("Enclave2026"));
  });

  it("no revienta ante un hash con formato invalido", () => {
    expect(verificarPassword("x", "no-es-un-hash")).toBe(false);
    expect(verificarPassword("x", "")).toBe(false);
    expect(verificarPassword("x", "scrypt:solo-dos-partes")).toBe(false);
  });

  it("rechaza un hash de longitud distinta sin lanzar", () => {
    expect(verificarPassword("x", "scrypt:abcd:00ff")).toBe(false);
  });
});

describe("politica de contrasenas", () => {
  it("acepta una contrasena valida", () => {
    expect(validarPassword("Enclave2026")).toBeNull();
  });

  it.each([
    ["corta1", "al menos 8"],
    ["12345678", "al menos una letra"],
    ["abcdefgh", "al menos un numero"],
  ])("rechaza %s", (password, fragmento) => {
    const error = validarPassword(password);
    expect(error).toContain(fragmento);
  });
});
