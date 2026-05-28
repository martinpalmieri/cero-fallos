"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/site";
import { withoutJugarLink } from "@/lib/features/jugar";

const linkGroups = [
  {
    title: "Practicar",
    links: withoutJugarLink([
      { href: "/practice", label: "Practicar" },
      { href: "/test", label: "Simulacro" },
      { href: "/mistakes", label: "Fallos" },
      { href: "/temas", label: "Temas" },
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
    ],
  },
  {
    title: "Legal / información",
    links: [
      { href: "/sobre", label: "Sobre" },
      { href: "/fuentes", label: "Fuentes" },
      { href: "/llms.txt", label: "llms.txt" },
    ],
  },
] as const;

export function AppFooter() {
  const pathname = usePathname();
  if (pathname === "/jugar") return null;
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_2fr] lg:px-8">
        <div className="flex flex-col gap-4">
          <Link
            href="/"
            className="w-fit rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            aria-label="Cero Fallos — inicio"
          >
            <Image
              src="/cerofallos-logotipo-transparent.png"
              alt=""
              width={130}
              height={40}
              style={{ width: "auto", height: "2rem" }}
            />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Practica el teórico del permiso B hasta llegar a cero fallos.
          </p>
          <span className="inline-flex w-fit items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            No afiliado a la DGT
          </span>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="font-heading text-xs font-bold uppercase tracking-[0.08em] text-foreground">
                {group.title}
              </h2>
              <ul className="mt-3 flex flex-col gap-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-10 items-center rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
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
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 sm:px-6 lg:px-8">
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
