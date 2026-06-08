import type { Metadata } from "next";
import Link from "next/link";
import { primaryButtonBaseClass } from "@/lib/ui/buttonClasses";

export const metadata: Metadata = {
  title: "Sin conexión",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-4 px-4 py-12 sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
        Sin conexión
      </h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        No pudimos cargar esta página. Vuelve a intentarlo cuando tengas
        conexión.
      </p>
      <Link href="/practice" className={`${primaryButtonBaseClass} w-full`}>
        Volver a practicar
      </Link>
    </main>
  );
}
