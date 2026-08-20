"use client";

import { useActionState, useEffect } from "react";
import {
  guardarExperto,
  guardarPregunta,
  guardarPrograma,
  guardarPublicacion,
  matricularUsuario,
  type EstadoAdmin,
} from "@/lib/acciones/admin";
import { parseJSON } from "@/lib/utils";
import { AreaTexto, Aviso, Boton, Campo, Entrada, Seleccion, Tarjeta } from "@/components/ui";

const INICIAL: EstadoAdmin = {};

/**
 * Tras GUARDAR, la accion devuelve el id y una revision unica. Se abre el
 * detalle con navegación completa para recargar los datos persistidos sin
 * depender del redirect interno de RSC.
 */
function useAbrirRegistroGuardado(seccion: string, estado: EstadoAdmin) {
  useEffect(() => {
    if (estado.id && estado.revision) {
      // Se navega con ?guardado=1 porque el remontaje del formulario
      // descarta el estado de useActionState: la confirmacion la pinta
      // la pagina de detalle a partir de la query.
      window.location.replace(
        `/admin/${seccion}/${estado.id}?guardado=1&revision=${encodeURIComponent(estado.revision)}`,
      );
    }
  }, [estado.id, estado.revision, seccion]);
}

function Respuesta({ estado }: { estado: EstadoAdmin }) {
  if (estado.error) return <Aviso tono="peligro">{estado.error}</Aviso>;
  if (estado.exito) return <Aviso tono="exito">{estado.exito}</Aviso>;
  return null;
}

function Casilla({
  name,
  etiqueta,
  defaultChecked,
}: {
  name: string;
  etiqueta: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 rounded-md border border-neutro-200 bg-neutro-50 px-3 py-2 text-sm font-medium text-marca-900">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 accent-marca-700"
      />
      {etiqueta}
    </label>
  );
}

const aLineas = (valor?: string | null) => parseJSON<string[]>(valor, []).join("\n");

const temarioALineas = (valor?: string | null) => {
  const items = parseJSON<unknown[]>(valor, []);
  return items
    .map((item) => {
      if (typeof item === "string") return item;
      if (!item || typeof item !== "object") return "";
      const modulo = item as { titulo?: string; lecciones?: string[] };
      const lecciones = Array.isArray(modulo.lecciones) ? modulo.lecciones.join("; ") : "";
      return `${modulo.titulo ?? ""}${lecciones ? ` | ${lecciones}` : ""}`;
    })
    .filter(Boolean)
    .join("\n");
};

export type ProgramaFormulario = {
  id: string;
  slug: string;
  titulo: string;
  resumen: string;
  descripcion: string;
  tipo: string;
  area: string;
  modalidad: string;
  nivel: string;
  intensidad: number;
  duracionSemanas: number;
  precioCOP: number;
  gratuito: boolean;
  destacado: boolean;
  imagenTono: string;
  imagenUrl: string | null;
  orden: number;
  temario: string;
  resultados: string;
  requisitos: string;
  dirigidoA: string;
  certificaHoras: number;
  publicado: boolean;
  expertoId: string;
};

export function FormularioPrograma({
  programa,
  expertos,
}: {
  programa?: ProgramaFormulario;
  expertos: { id: string; nombre: string; activo: boolean }[];
}) {
  const [estado, accion, pendiente] = useActionState(guardarPrograma, INICIAL);
  useAbrirRegistroGuardado("programas", estado);
  const nuevo = !programa;

  return (
    <form action={accion} className="space-y-6" data-testid="form-programa">
      {programa ? <input type="hidden" name="id" value={programa.id} /> : null}
      <Respuesta estado={estado} />

      <Tarjeta className="grid gap-5 p-5 md:grid-cols-2">
        <Campo etiqueta="Título" htmlFor="titulo" requerido>
          <Entrada id="titulo" name="titulo" defaultValue={programa?.titulo} required />
        </Campo>
        <Campo etiqueta="Slug" htmlFor="slug" ayuda="URL estable: letras minúsculas, números y guiones." requerido>
          <Entrada id="slug" name="slug" defaultValue={programa?.slug} pattern="[a-z0-9-]+" required />
        </Campo>
        <div className="md:col-span-2">
          <Campo etiqueta="Resumen" htmlFor="resumen" requerido>
            <AreaTexto id="resumen" name="resumen" defaultValue={programa?.resumen} required />
          </Campo>
        </div>
        <div className="md:col-span-2">
          <Campo etiqueta="Descripción comercial" htmlFor="descripcion" requerido>
            <AreaTexto id="descripcion" name="descripcion" className="min-h-36" defaultValue={programa?.descripcion} required />
          </Campo>
        </div>
        <Campo etiqueta="Tipo" htmlFor="tipo">
          <Seleccion id="tipo" name="tipo" defaultValue={programa?.tipo ?? "curso"}>
            <option value="curso">Curso</option>
            <option value="diplomado">Diplomado</option>
            <option value="taller">Taller</option>
            <option value="ruta">Ruta de aprendizaje</option>
          </Seleccion>
        </Campo>
        <Campo etiqueta="Área jurídica" htmlFor="area">
          <Entrada id="area" name="area" defaultValue={programa?.area ?? "Derecho administrativo"} />
        </Campo>
        <Campo etiqueta="Experto" htmlFor="expertoId" requerido>
          <Seleccion id="expertoId" name="expertoId" defaultValue={programa?.expertoId} required>
            <option value="">Seleccione...</option>
            {expertos.map((experto) => (
              <option key={experto.id} value={experto.id}>{experto.nombre}{experto.activo ? "" : " (inactivo)"}</option>
            ))}
          </Seleccion>
        </Campo>
        <Campo etiqueta="Modalidad" htmlFor="modalidad">
          <Seleccion id="modalidad" name="modalidad" defaultValue={programa?.modalidad ?? "Virtual"}>
            <option>Virtual</option><option>Híbrida</option><option>Presencial</option>
          </Seleccion>
        </Campo>
        <Campo etiqueta="Nivel" htmlFor="nivel">
          <Seleccion id="nivel" name="nivel" defaultValue={programa?.nivel ?? "Intermedio"}>
            <option>Básico</option><option>Intermedio</option><option>Avanzado</option>
          </Seleccion>
        </Campo>
        <Campo etiqueta="Intensidad (horas)" htmlFor="intensidad">
          <Entrada id="intensidad" name="intensidad" type="number" min="0" defaultValue={programa?.intensidad ?? 12} />
        </Campo>
        <Campo etiqueta="Duración (semanas)" htmlFor="duracionSemanas">
          <Entrada id="duracionSemanas" name="duracionSemanas" type="number" min="0" defaultValue={programa?.duracionSemanas ?? 4} />
        </Campo>
        <Campo etiqueta="Precio COP" htmlFor="precioCOP">
          <Entrada id="precioCOP" name="precioCOP" type="number" min="0" step="1000" defaultValue={programa?.precioCOP ?? 0} />
        </Campo>
        <Campo etiqueta="Horas certificadas" htmlFor="certificaHoras">
          <Entrada id="certificaHoras" name="certificaHoras" type="number" min="0" defaultValue={programa?.certificaHoras ?? 12} />
        </Campo>
        <Campo etiqueta="Orden de aparición" htmlFor="orden">
          <Entrada id="orden" name="orden" type="number" defaultValue={programa?.orden ?? 0} />
        </Campo>
        <Campo etiqueta="Tono visual" htmlFor="imagenTono">
          <Seleccion id="imagenTono" name="imagenTono" defaultValue={programa?.imagenTono ?? "marca"}>
            <option value="marca">Verde ENCLAVE</option><option value="acento">Dorado institucional</option><option value="info">Azul profundo</option><option value="exito">Esmeralda</option>
          </Seleccion>
        </Campo>
        <div className="md:col-span-2">
          <Campo etiqueta="URL de imagen" htmlFor="imagenUrl" ayuda="Opcional. Use una imagen autorizada y optimizada.">
            <Entrada id="imagenUrl" name="imagenUrl" type="url" defaultValue={programa?.imagenUrl ?? ""} />
          </Campo>
        </div>
      </Tarjeta>

      <Tarjeta className="grid gap-5 p-5 md:grid-cols-2">
        <Campo etiqueta="Temario" htmlFor="temario" ayuda="Un módulo por línea. Formato: Título | lección 1; lección 2.">
          <AreaTexto id="temario" name="temario" className="min-h-40" defaultValue={temarioALineas(programa?.temario)} />
        </Campo>
        <Campo etiqueta="Resultados de aprendizaje" htmlFor="resultados" ayuda="Un resultado por línea.">
          <AreaTexto id="resultados" name="resultados" className="min-h-40" defaultValue={aLineas(programa?.resultados)} />
        </Campo>
        <Campo etiqueta="Requisitos" htmlFor="requisitos" ayuda="Uno por línea.">
          <AreaTexto id="requisitos" name="requisitos" defaultValue={aLineas(programa?.requisitos)} />
        </Campo>
        <Campo etiqueta="Dirigido a" htmlFor="dirigidoA" ayuda="Un perfil por línea.">
          <AreaTexto id="dirigidoA" name="dirigidoA" defaultValue={aLineas(programa?.dirigidoA)} />
        </Campo>
      </Tarjeta>

      <Tarjeta className="grid gap-3 p-5 sm:grid-cols-3">
        <Casilla name="publicado" etiqueta="Visible en catálogo" defaultChecked={nuevo || programa?.publicado} />
        <Casilla name="destacado" etiqueta="Programa destacado" defaultChecked={programa?.destacado} />
        <Casilla name="gratuito" etiqueta="Acceso gratuito" defaultChecked={programa?.gratuito} />
      </Tarjeta>

      <div className="flex justify-end">
        <Boton type="submit" tamano="lg" disabled={pendiente}>{pendiente ? "Guardando..." : "Guardar programa"}</Boton>
      </div>
    </form>
  );
}

export type ExpertoFormulario = {
  id: string; slug: string; nombre: string; titulo: string; bio: string;
  areas: string; iniciales: string; activo: boolean; fotoUrl: string | null; enlaceUrl: string | null;
};

export function FormularioExperto({ experto }: { experto?: ExpertoFormulario }) {
  const [estado, accion, pendiente] = useActionState(guardarExperto, INICIAL);
  useAbrirRegistroGuardado("expertos", estado);
  return (
    <form action={accion} className="space-y-6" data-testid="form-experto">
      {experto ? <input type="hidden" name="id" value={experto.id} /> : null}
      <Respuesta estado={estado} />
      <Tarjeta className="grid gap-5 p-5 md:grid-cols-2">
        <Campo etiqueta="Nombre" htmlFor="nombre" requerido><Entrada id="nombre" name="nombre" defaultValue={experto?.nombre} required /></Campo>
        <Campo etiqueta="Slug" htmlFor="slug" requerido><Entrada id="slug" name="slug" defaultValue={experto?.slug} pattern="[a-z0-9-]+" required /></Campo>
        <Campo etiqueta="Cargo o especialidad" htmlFor="titulo" requerido><Entrada id="titulo" name="titulo" defaultValue={experto?.titulo} required /></Campo>
        <Campo etiqueta="Iniciales" htmlFor="iniciales"><Entrada id="iniciales" name="iniciales" maxLength={4} defaultValue={experto?.iniciales} /></Campo>
        <div className="md:col-span-2"><Campo etiqueta="Biografía" htmlFor="bio" requerido><AreaTexto id="bio" name="bio" className="min-h-36" defaultValue={experto?.bio} required /></Campo></div>
        <Campo etiqueta="Áreas" htmlFor="areas" ayuda="Una por línea."><AreaTexto id="areas" name="areas" defaultValue={aLineas(experto?.areas)} /></Campo>
        <div className="space-y-5">
          <Campo etiqueta="URL de fotografía" htmlFor="fotoUrl"><Entrada id="fotoUrl" name="fotoUrl" type="url" defaultValue={experto?.fotoUrl ?? ""} /></Campo>
          <Campo etiqueta="Perfil externo" htmlFor="enlaceUrl"><Entrada id="enlaceUrl" name="enlaceUrl" type="url" defaultValue={experto?.enlaceUrl ?? ""} /></Campo>
        </div>
        <div className="md:col-span-2"><Casilla name="activo" etiqueta="Experto activo" defaultChecked={!experto || experto.activo} /></div>
      </Tarjeta>
      <div className="flex justify-end"><Boton type="submit" tamano="lg" disabled={pendiente}>{pendiente ? "Guardando..." : "Guardar experto"}</Boton></div>
    </form>
  );
}

export type PublicacionFormulario = {
  id: string; slug: string; titulo: string; resumen: string; cuerpo: string; categoria: string;
  etiquetas: string; fuente: string; urlFuente: string | null; esDemo: boolean; destacada: boolean;
  publicada: boolean; publicadoEn: string;
};

export function FormularioPublicacion({ publicacion }: { publicacion?: PublicacionFormulario }) {
  const [estado, accion, pendiente] = useActionState(guardarPublicacion, INICIAL);
  useAbrirRegistroGuardado("observatorio", estado);
  return (
    <form action={accion} className="space-y-6" data-testid="form-publicacion">
      {publicacion ? <input type="hidden" name="id" value={publicacion.id} /> : null}
      <Respuesta estado={estado} />
      <Tarjeta className="grid gap-5 p-5 md:grid-cols-2">
        <Campo etiqueta="Título" htmlFor="titulo" requerido><Entrada id="titulo" name="titulo" defaultValue={publicacion?.titulo} required /></Campo>
        <Campo etiqueta="Slug" htmlFor="slug" requerido><Entrada id="slug" name="slug" defaultValue={publicacion?.slug} pattern="[a-z0-9-]+" required /></Campo>
        <div className="md:col-span-2"><Campo etiqueta="Resumen" htmlFor="resumen" requerido><AreaTexto id="resumen" name="resumen" defaultValue={publicacion?.resumen} required /></Campo></div>
        <div className="md:col-span-2"><Campo etiqueta="Contenido" htmlFor="cuerpo" ayuda="Separe los párrafos con una línea en blanco." requerido><AreaTexto id="cuerpo" name="cuerpo" className="min-h-72" defaultValue={publicacion?.cuerpo} required /></Campo></div>
        <Campo etiqueta="Categoría" htmlFor="categoria"><Entrada id="categoria" name="categoria" defaultValue={publicacion?.categoria ?? "Actualidad jurídica"} /></Campo>
        <Campo etiqueta="Fecha de publicación" htmlFor="publicadoEn"><Entrada id="publicadoEn" name="publicadoEn" type="date" defaultValue={publicacion?.publicadoEn ?? new Date().toISOString().slice(0, 10)} /></Campo>
        <Campo etiqueta="Fuente" htmlFor="fuente" requerido><Entrada id="fuente" name="fuente" defaultValue={publicacion?.fuente ?? "ENCLAVE Asesorías"} required /></Campo>
        <Campo etiqueta="URL de la fuente" htmlFor="urlFuente"><Entrada id="urlFuente" name="urlFuente" type="url" defaultValue={publicacion?.urlFuente ?? ""} /></Campo>
        <div className="md:col-span-2"><Campo etiqueta="Etiquetas" htmlFor="etiquetas" ayuda="Una por línea."><AreaTexto id="etiquetas" name="etiquetas" defaultValue={aLineas(publicacion?.etiquetas)} /></Campo></div>
      </Tarjeta>
      <Tarjeta className="grid gap-3 p-5 sm:grid-cols-3">
        <Casilla name="publicada" etiqueta="Publicada" defaultChecked={!publicacion || publicacion.publicada} />
        <Casilla name="destacada" etiqueta="Destacada" defaultChecked={publicacion?.destacada} />
        <Casilla name="esDemo" etiqueta="Contenido demostrativo" defaultChecked={!publicacion || publicacion.esDemo} />
      </Tarjeta>
      <div className="flex justify-end"><Boton type="submit" tamano="lg" disabled={pendiente}>{pendiente ? "Guardando..." : "Guardar publicación"}</Boton></div>
    </form>
  );
}

export type PreguntaFormulario = {
  id: string; cargoId: string; uso: string; competencia: string; enunciado: string;
  opciones: string; respuesta: string; explicacion: string; dificultad: string; fuenteDemo: string; activa: boolean;
};

export function FormularioPregunta({
  pregunta,
  cargos,
}: {
  pregunta?: PreguntaFormulario;
  cargos: { id: string; nombre: string; convocatoria: { entidad: { nombre: string } } }[];
}) {
  const [estado, accion, pendiente] = useActionState(guardarPregunta, INICIAL);
  useAbrirRegistroGuardado("preguntas", estado);
  const opciones = parseJSON<{ id: string; texto: string }[]>(pregunta?.opciones, []);
  const opcion = (id: string) => opciones.find((item) => item.id === id)?.texto ?? "";
  return (
    <form action={accion} className="space-y-6" data-testid="form-pregunta">
      {pregunta ? <input type="hidden" name="id" value={pregunta.id} /> : null}
      <Respuesta estado={estado} />
      <Tarjeta className="grid gap-5 p-5 md:grid-cols-2">
        <div className="md:col-span-2"><Campo etiqueta="Cargo" htmlFor="cargoId" requerido><Seleccion id="cargoId" name="cargoId" defaultValue={pregunta?.cargoId} required><option value="">Seleccione...</option>{cargos.map((cargo) => <option key={cargo.id} value={cargo.id}>{cargo.nombre} · {cargo.convocatoria.entidad.nombre}</option>)}</Seleccion></Campo></div>
        <Campo etiqueta="Uso" htmlFor="uso"><Seleccion id="uso" name="uso" defaultValue={pregunta?.uso ?? "ambos"}><option value="ambos">Diagnóstico y simulacro</option><option value="diagnostico">Solo diagnóstico</option><option value="simulacro">Solo simulacro</option></Seleccion></Campo>
        <Campo etiqueta="Dificultad" htmlFor="dificultad"><Seleccion id="dificultad" name="dificultad" defaultValue={pregunta?.dificultad ?? "media"}><option value="baja">Baja</option><option value="media">Media</option><option value="alta">Alta</option></Seleccion></Campo>
        <div className="md:col-span-2"><Campo etiqueta="Competencia" htmlFor="competencia" requerido><Entrada id="competencia" name="competencia" defaultValue={pregunta?.competencia} required /></Campo></div>
        <div className="md:col-span-2"><Campo etiqueta="Enunciado" htmlFor="enunciado" requerido><AreaTexto id="enunciado" name="enunciado" className="min-h-32" defaultValue={pregunta?.enunciado} required /></Campo></div>
        {(["a", "b", "c", "d"] as const).map((id) => <Campo key={id} etiqueta={`Opción ${id.toUpperCase()}`} htmlFor={`opcion_${id}`} requerido><AreaTexto id={`opcion_${id}`} name={`opcion_${id}`} defaultValue={opcion(id)} required /></Campo>)}
        <Campo etiqueta="Respuesta correcta" htmlFor="respuesta"><Seleccion id="respuesta" name="respuesta" defaultValue={pregunta?.respuesta ?? "a"}><option value="a">A</option><option value="b">B</option><option value="c">C</option><option value="d">D</option></Seleccion></Campo>
        <Campo etiqueta="Fuente o nota editorial" htmlFor="fuenteDemo"><Entrada id="fuenteDemo" name="fuenteDemo" defaultValue={pregunta?.fuenteDemo ?? "Contenido pedagógico ENCLAVE"} /></Campo>
        <div className="md:col-span-2"><Campo etiqueta="Explicación pedagógica" htmlFor="explicacion" requerido><AreaTexto id="explicacion" name="explicacion" className="min-h-32" defaultValue={pregunta?.explicacion} required /></Campo></div>
        <div className="md:col-span-2"><Casilla name="activa" etiqueta="Pregunta disponible" defaultChecked={!pregunta || pregunta.activa} /></div>
      </Tarjeta>
      <div className="flex justify-end"><Boton type="submit" tamano="lg" disabled={pendiente}>{pendiente ? "Guardando..." : "Guardar pregunta"}</Boton></div>
    </form>
  );
}

export function FormularioMatricula({
  usuarios,
  programas,
}: {
  usuarios: { id: string; nombre: string; apellido: string; email: string }[];
  programas: { id: string; titulo: string }[];
}) {
  const [estado, accion, pendiente] = useActionState(matricularUsuario, INICIAL);
  return (
    <form action={accion} className="space-y-4" data-testid="form-matricula">
      <Respuesta estado={estado} />
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <Campo etiqueta="Usuario" htmlFor="userId"><Seleccion id="userId" name="userId" required><option value="">Seleccione...</option>{usuarios.map((usuario) => <option key={usuario.id} value={usuario.id}>{usuario.nombre} {usuario.apellido} · {usuario.email}</option>)}</Seleccion></Campo>
        <Campo etiqueta="Programa" htmlFor="programaId"><Seleccion id="programaId" name="programaId" required><option value="">Seleccione...</option>{programas.map((programa) => <option key={programa.id} value={programa.id}>{programa.titulo}</option>)}</Seleccion></Campo>
        <Boton type="submit" disabled={pendiente}>{pendiente ? "Matriculando..." : "Crear matrícula"}</Boton>
      </div>
    </form>
  );
}
