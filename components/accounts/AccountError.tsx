"use client";
export function AccountError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-12">
      <h1 className="text-3xl font-bold">No hemos podido cargar tu cuenta</h1>
      <p>
        Comprueba tu conexión e inténtalo de nuevo. Tus datos no se han
        modificado.
      </p>
      <button
        className="min-h-12 rounded-control bg-primary px-5 font-semibold"
        onClick={reset}
      >
        Reintentar
      </button>
    </main>
  );
}
