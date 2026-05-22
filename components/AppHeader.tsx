"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileNav } from "@/components/MobileNav";

const navLinks = [
  { href: "/practice", label: "Practicar" },
  { href: "/test", label: "Simulacro" },
  { href: "/mistakes", label: "Fallos" },
  { href: "/temas", label: "Temas" },
  { href: "/jugar", label: "Jugar" },
] as const;

export function AppHeader() {
  const pathname = usePathname();
  const isExamPage =
    pathname === "/test" ||
    pathname === "/practice" ||
    pathname === "/mistakes" ||
    pathname === "/jugar";

  return (
    <header className="border-b border-border bg-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-4 lg:px-8">
        <Link
          href="/"
          className="shrink-0 font-serif text-lg font-semibold tracking-tight text-foreground"
        >
          Cero Fallos
        </Link>

        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label="Principal"
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!isExamPage ? (
            <Link
              href="/test"
              className="hidden h-11 shrink-0 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex"
            >
              Empezar
            </Link>
          ) : (
            <span className="hidden h-11 w-[4.5rem] shrink-0 md:block" aria-hidden />
          )}
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
