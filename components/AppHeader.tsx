"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-serif text-lg font-semibold tracking-tight text-foreground"
        >
          Cero Fallos
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Principal">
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

        {!isExamPage ? (
          <Link
            href="/test"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Empezar
          </Link>
        ) : (
          <span className="h-9 w-[88px] shrink-0" aria-hidden />
        )}
      </div>
    </header>
  );
}
