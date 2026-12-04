import Link from "next/link";
export const accountButton =
  "inline-flex min-h-12 items-center justify-center rounded-control bg-primary px-5 py-3 font-semibold text-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4";
export const accountInput =
  "min-h-12 w-full rounded-control border border-border-strong bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2";
export function AccountShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="mb-3 text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Mi carnet · Cero Fallos
      </p>
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <div className="space-y-6">{children}</div>
      <p className="mt-10 border-t border-border pt-5 text-sm text-muted-foreground">
        <Link href="/test" className="underline">
          Seguir practicando sin cuenta
        </Link>{" "}
        ·{" "}
        <Link href="/privacidad" className="underline">
          Privacidad
        </Link>
      </p>
    </main>
  );
}
