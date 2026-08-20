/** Esqueleto de carga del area autenticada. */
export default function CargandoApp() {
  return (
    <div className="animate-none" aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando</span>

      <div className="mb-8 space-y-3">
        <div className="esqueleto h-4 w-32" />
        <div className="esqueleto h-8 w-72 max-w-full" />
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="esqueleto h-28" />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="esqueleto h-56" />
          <div className="esqueleto h-72" />
        </div>
        <div className="space-y-6">
          <div className="esqueleto h-80" />
          <div className="esqueleto h-40" />
        </div>
      </div>
    </div>
  );
}
