import { randomBytes } from "node:crypto";

/**
 * Contrato de pasarela de pago.
 * ---------------------------------------------------------------------------
 * El prototipo no integra una pasarela real (requiere contrato y credenciales
 * externas). DemoPaymentProvider completa el flujo comercial de principio a
 * fin y deja el punto de extension listo para Wompi, PayU o Mercado Pago:
 * basta implementar esta interfaz y registrarla en obtenerProveedorPago().
 */

export type SolicitudPago = {
  referencia: string;
  montoCOP: number;
  descripcion: string;
  emailComprador: string;
  /** Datos no sensibles del formulario de checkout demostrativo. */
  metodo: "tarjeta-demo" | "pse-demo";
};

export type ResultadoPago = {
  exitoso: boolean;
  referencia: string;
  autorizacion: string | null;
  mensaje: string;
  proveedor: string;
};

export interface PaymentProvider {
  readonly nombre: string;
  /** true si la pasarela mueve dinero real. La UI lo usa para avisar. */
  readonly esReal: boolean;
  procesar(solicitud: SolicitudPago): Promise<ResultadoPago>;
}

/**
 * Pasarela simulada: no contacta ningun servicio externo y no mueve dinero.
 * Aprueba siempre salvo que el monto sea invalido, para que la demostracion
 * comercial sea reproducible.
 */
export class DemoPaymentProvider implements PaymentProvider {
  readonly nombre = "demo";
  readonly esReal = false;

  async procesar(solicitud: SolicitudPago): Promise<ResultadoPago> {
    if (solicitud.montoCOP < 0) {
      return {
        exitoso: false,
        referencia: solicitud.referencia,
        autorizacion: null,
        mensaje: "El monto de la orden no es valido.",
        proveedor: this.nombre,
      };
    }

    return {
      exitoso: true,
      referencia: solicitud.referencia,
      autorizacion: `DEMO-${randomBytes(4).toString("hex").toUpperCase()}`,
      mensaje:
        solicitud.montoCOP === 0
          ? "Inscripcion gratuita confirmada."
          : "Pago aprobado en modo demostracion. No se realizo ningun cargo real.",
      proveedor: this.nombre,
    };
  }
}

let instancia: PaymentProvider | null = null;

export function obtenerProveedorPago(): PaymentProvider {
  if (instancia) return instancia;
  // Unico proveedor disponible en el prototipo; el switch queda preparado.
  instancia = new DemoPaymentProvider();
  return instancia;
}

/** Referencia legible para el comprador y para soporte. */
export function generarReferencia(): string {
  const fecha = new Date();
  const ymd = `${fecha.getFullYear()}${String(fecha.getMonth() + 1).padStart(2, "0")}${String(fecha.getDate()).padStart(2, "0")}`;
  return `ENC-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}
