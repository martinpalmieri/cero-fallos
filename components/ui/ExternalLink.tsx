import type { MouseEventHandler, ReactNode } from "react";

const newTabText = {
  es: "se abre en una pestaña nueva",
  en: "opens in a new tab",
  uk: "відкривається в новій вкладці",
  ar: "يفتح في علامة تبويب جديدة",
};

export function ExternalLink({
  href,
  hrefLang,
  locale = "es",
  className,
  onClick,
  children,
}: {
  href: string;
  hrefLang?: string;
  locale?: keyof typeof newTabText;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      hrefLang={hrefLang}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={onClick}
    >
      {children}
      <span aria-hidden="true" className="ms-1 inline-block text-[0.8em] opacity-70">
        ↗
      </span>
      <span className="sr-only"> ({newTabText[locale]})</span>
    </a>
  );
}
