"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileNav } from "@/components/MobileNav";
import { withoutJugarLink } from "@/lib/features/jugar";

const navLinks = withoutJugarLink([
  { href: "/practice", label: "Practicar" },
  { href: "/test", label: "Simulacro" },
  { href: "/mistakes", label: "Fallos" },
  { href: "/temas", label: "Temas" },
  { href: "/jugar", label: "Jugar" },
] as const);

export function AppHeader() {
  const pathname = usePathname();
  if (pathname === "/jugar") return null;
  const isExamPage =
    pathname === "/test" ||
    pathname === "/practice" ||
    pathname === "/mistakes";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <Link
          href="/"
          className="shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          aria-label="Cero Fallos — inicio"
        >
          <Image
            src="/cerofallos-isotipo-transparent.png"
            alt=""
            width={40}
            height={46}
            className="md:hidden"
            style={{ width: "auto", height: "2.5rem" }}
            priority
          />
          <Image
            src="/cerofallos-logotipo-transparent.png"
            alt=""
            width={130}
            height={40}
            className="hidden md:block"
            style={{ width: "auto", height: "2.5rem" }}
            priority
          />
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Principal"
        >
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={
                  isActive
                    ? "nav-link rounded-full border border-primary bg-warning-soft px-3 py-2 text-sm font-bold text-foreground"
                    : "nav-link rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {!isExamPage ? (
            <Link
              href="/test"
              className="nav-link hidden h-11 shrink-0 items-center justify-center rounded-full bg-primary px-4 text-sm font-extrabold text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover md:inline-flex"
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
