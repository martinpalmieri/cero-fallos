"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand/BrandMark";
import { MobileNav } from "@/components/MobileNav";
import { recordNavigationClick } from "@/lib/analytics/navigation";
import { withoutJugarLink } from "@/lib/features/jugar";
import { IconCar } from "@/lib/ui/icons";

const navLinks = withoutJugarLink([
  { href: "/mi-carnet", label: "Mi carnet" },
  { href: "/test", label: "Simulacro" },
  { href: "/temas", label: "Temas" },
  { href: "/#progreso", label: "Mi progreso" },
  { href: "/jugar", label: "Jugar" },
] as const);

const focusRingClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

function isActivePath(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppHeader() {
  const pathname = usePathname();
  if (pathname === "/jugar") return null;

  return (
    <header lang="es" className="sticky top-0 z-50 border-b border-border bg-background">
      <a
        href="#contenido"
        className={`absolute left-4 top-2 z-[60] -translate-y-24 rounded-control bg-foreground px-4 py-3 text-sm font-bold text-background focus:translate-y-0 ${focusRingClass}`}
      >
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 lg:gap-10">
          <BrandMark size="md" />

          <nav className="hidden h-16 items-stretch md:flex" aria-label="Principal">
            {navLinks.map((link) => {
              const isActive = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() =>
                    recordNavigationClick({
                      source: "header",
                      placement: "primary",
                      href: link.href,
                    })
                  }
                  aria-current={isActive ? "page" : undefined}
                  className={`relative inline-flex items-center px-3 text-sm font-semibold transition-colors after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] after:rounded-full ${focusRingClass} ${
                    isActive
                      ? "text-foreground after:bg-primary"
                      : "text-muted-foreground hover:text-foreground hover:after:bg-border-strong"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/permiso-b"
            onClick={() =>
              recordNavigationClick({
                source: "header",
                placement: "secondary",
                href: "/permiso-b",
              })
            }
            aria-current={pathname === "/permiso-b" ? "page" : undefined}
            className={`hidden h-10 items-center gap-2 rounded-control border border-border-strong bg-surface px-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground md:inline-flex ${focusRingClass}`}
          >
            <IconCar className="h-4 w-4" />
            Permiso B
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
