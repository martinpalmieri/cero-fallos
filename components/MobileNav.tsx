"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { recordNavigationClick } from "@/lib/analytics/navigation";
import { withoutJugarLink } from "@/lib/features/jugar";
import { IconChevronRight } from "@/lib/ui/icons";

const primaryLinks = withoutJugarLink([
  { href: "/mi-carnet", label: "Mi carnet" },
  { href: "/test", label: "Simulacro de examen" },
  { href: "/practice", label: "Práctica rápida" },
  { href: "/temas", label: "Practicar por temas" },
  { href: "/mistakes", label: "Repasar fallos" },
  { href: "/#progreso", label: "Mi progreso" },
  { href: "/jugar", label: "Jugar" },
] as const);

const moreLinks = [
  { href: "/permiso-b", label: "Permiso B" },
  { href: "/primer-coche", label: "Primer coche" },
] as const;

const focusRingClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

function isActivePath(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    function onPointerDown(event: PointerEvent) {
      const root = rootRef.current;
      if (!root || root.contains(event.target as Node)) return;
      setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function renderLink(
    link: { href: string; label: string },
    placement: "primary" | "secondary",
  ) {
    const isActive = isActivePath(pathname, link.href);
    return (
      <li key={link.href}>
        <Link
          href={link.href}
          aria-current={isActive ? "page" : undefined}
          className={`flex min-h-12 items-center justify-between gap-3 rounded-control px-3 text-base font-semibold transition-colors hover:bg-muted focus-visible:outline-offset-[-2px] ${focusRingClass} ${
            isActive ? "bg-primary-soft text-foreground" : "text-foreground"
          }`}
          onClick={() => {
            recordNavigationClick({ source: "mobile_menu", placement, href: link.href });
            setOpen(false);
          }}
        >
          {link.label}
          <IconChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>
      </li>
    );
  }

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        type="button"
        className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-control border border-border-strong bg-surface px-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground ${focusRingClass}`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {open ? (
            <path d="M6 6l12 12M18 6 6 18" />
          ) : (
            <>
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </>
          )}
        </svg>
        <span aria-hidden>Menú</span>
      </button>

      {open ? (
        <nav
          id={menuId}
          className="fixed inset-x-0 top-16 z-50 max-h-[calc(100svh-4rem)] overflow-y-auto border-b border-border bg-background px-4 pb-5 pt-3 shadow-raised"
          aria-label="Principal"
        >
          <ul className="flex flex-col gap-0.5">{primaryLinks.map((link) => renderLink(link, "primary"))}</ul>
          <ul className="mt-3 flex flex-col gap-0.5 border-t border-border pt-3">
            {moreLinks.map((link) => renderLink(link, "secondary"))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
