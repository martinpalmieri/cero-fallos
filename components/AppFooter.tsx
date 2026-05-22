import Link from "next/link";
import { siteConfig } from "@/lib/site";

const footerLinks = [
  { href: "/practice", label: "Practicar" },
  { href: "/jugar", label: "Jugar" },
  { href: "/test", label: "Simulacro" },
  { href: "/temas", label: "Temas" },
  { href: "/guias", label: "Guías" },
  { href: "/primer-coche", label: "Primer coche" },
  { href: "/sobre", label: "Sobre" },
  { href: "/fuentes", label: "Fuentes" },
] as const;

export function AppFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-surface/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            © {year} {siteConfig.name}
          </p>
          <nav className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Pie">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
          Cero Fallos no está afiliado a la DGT ni a ninguna autoescuela. Las
          preguntas están redactadas para practicar con formato tipo examen y se
          revisan de forma continua.
        </p>
        <p className="text-xs text-muted-foreground/80">
          <Link
            href="/llms.txt"
            className="transition-colors hover:text-muted-foreground"
          >
            llms.txt
          </Link>
        </p>
      </div>
    </footer>
  );
}
