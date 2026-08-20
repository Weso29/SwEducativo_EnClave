import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Precio en pesos colombianos, sin decimales. */
export function formatoCOP(valor: number): string {
  if (valor === 0) return "Gratuito";
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);
}

/** Fecha larga en espanol: "12 de marzo de 2026". */
export function formatoFecha(fecha: Date | string): string {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

/** Fecha corta: "12 mar 2026". */
export function formatoFechaCorta(fecha: Date | string): string {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** "hace 3 dias" / "en 2 meses" para convocatorias y publicaciones. */
export function tiempoRelativo(fecha: Date | string): string {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  const diffMs = d.getTime() - Date.now();
  const dias = Math.round(diffMs / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat("es-CO", { numeric: "auto" });
  if (Math.abs(dias) < 31) return rtf.format(dias, "day");
  const meses = Math.round(dias / 30);
  return rtf.format(meses, "month");
}

/** mm:ss para el cronometro del simulacro. */
export function formatoDuracion(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** "2 h 30 min" a partir de minutos. */
export function formatoMinutos(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Parseo tolerante de las columnas JSON del prototipo. */
export function parseJSON<T>(valor: string | null | undefined, porDefecto: T): T {
  if (!valor) return porDefecto;
  try {
    return JSON.parse(valor) as T;
  } catch {
    return porDefecto;
  }
}

export function iniciales(nombre: string, apellido: string): string {
  return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase();
}

/** Normaliza para busquedas: minusculas y sin tildes. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}
