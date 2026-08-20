import {
  IconoCheckCirculo,
  IconoDocumento,
  IconoJuego,
  IconoLibro,
  IconoPremio,
} from "@/components/ui/Iconos";

/**
 * Presentacion de los tipos de modulo. Vive fuera de las paginas porque Next
 * solo admite un conjunto cerrado de exportaciones en los archivos `page.tsx`.
 */

export const ICONO_ITEM = {
  leccion: IconoLibro,
  video: IconoJuego,
  lectura: IconoDocumento,
  actividad: IconoCheckCirculo,
  cuestionario: IconoPremio,
} as const;

export const ETIQUETA_ITEM: Record<string, string> = {
  leccion: "Leccion",
  video: "Video",
  lectura: "Lectura",
  actividad: "Actividad",
  cuestionario: "Cuestionario",
};
