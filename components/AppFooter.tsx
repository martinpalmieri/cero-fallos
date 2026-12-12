"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand/BrandMark";
import { openConsentPreferences } from "@/lib/analytics/consent";
import { siteConfig } from "@/lib/site";
import { withoutJugarLink } from "@/lib/features/jugar";

const linkGroups = [
  {
    title: "Practicar",
    links: withoutJugarLink([
      { href: "/test", label: "Simulacro" },
      { href: "/test-senales", label: "Test de señales" },
      { href: "/test-prioridad", label: "Test de prioridad" },
      { href: "/test-velocidad", label: "Test de velocidad" },
      { href: "/practice", label: "Práctica rápida" },
      { href: "/temas", label: "Temas" },
      { href: "/mistakes", label: "Repasar fallos" },
      { href: "/jugar", label: "Jugar" },
    ]),
  },
  {
    title: "Permiso B",
    links: [
      { href: "/examen-dgt", label: "Examen DGT" },
      { href: "/test-dgt", label: "Test DGT" },
      { href: "/permiso-b", label: "Permiso B" },
      { href: "/test-permiso-b", label: "Test permiso B" },
      { href: "/preguntas-examen-permiso-b", label: "Preguntas permiso B" },
    ],
  },
  {
    title: "Guías",
    links: [
      { href: "/guias", label: "Guías" },
      { href: "/primer-coche", label: "Primer coche" },
      { href: "/carnet-extranjero", label: "Carnet extranjero" },
    ],
  },
  {
    title: "Información",
    links: [
      { href: "/sobre", label: "Sobre Cero Fallos" },
      { href: "/fuentes", label: "Fuentes" },
      { href: "/llms.txt", label: "llms.txt" },
    ],
  },
] as const;

const focusRingClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export function AppFooter() {
  const pathname = usePathname();
  if (pathname === "/jugar") return null;
  const year = new Date().getFullYear();

  return (
    <footer lang="es" className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14 lg:px-8">
        <div className="flex flex-col items-start gap-4">
          <BrandMark size="lg" />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Tests tipo DGT para preparar el teórico del permiso B: simulacros,
            práctica por temas y repaso de fallos.
          </p>
          <p className="inline-flex items-center gap-2 rounded-control border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary-hover" />
            No afiliado a la DGT
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-foreground">
                {group.title}
              </h2>
              <ul className="mt-3 flex flex-col">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`inline-flex min-h-11 items-center rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline hover:underline-offset-4 ${focusRingClass}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 sm:px-6 lg:px-8">
          <p className="flex flex-wrap gap-x-4 text-xs leading-6">
            <Link
              href="/privacidad"
              className={`inline-flex min-h-11 items-center rounded-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline ${focusRingClass}`}
            >
              Privacidad y cookies
            </Link>
            <button
              type="button"
              onClick={openConsentPreferences}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline ${focusRingClass}`}
            >
              Preferencias de analítica
            </button>
          </p>
          <p className="text-xs leading-6 text-muted-foreground">
            © {year} {siteConfig.name}. Cero Fallos no está afiliado a la DGT ni
            a ninguna autoescuela. Las preguntas están redactadas para practicar
            con formato tipo examen y se revisan de forma continua.
          </p>
        </div>
      </div>
    </footer>
  );
}
