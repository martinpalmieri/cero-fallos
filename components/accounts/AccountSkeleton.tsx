// Shown while a private page is fetched. It keeps the page's frame (eyebrow,
// title, cards) so moving between Mi cuenta and Mi carnet does not look like
// a blank reload.
function Block({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-card bg-muted motion-safe:animate-pulse ${className}`}
    />
  );
}

export function AccountSkeleton({ title }: { title: string }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="mb-3 text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Mi carnet · Cero Fallos
      </p>
      <p
        aria-hidden="true"
        className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl"
      >
        {title}
      </p>
      <p role="status" className="sr-only">
        Cargando…
      </p>
      <div className="space-y-6">
        <Block className="h-44" />
        <Block className="h-36" />
        <Block className="h-28" />
      </div>
    </main>
  );
}
