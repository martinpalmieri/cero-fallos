import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowRight } from "@/lib/ui/icons";
import { textLinkClass } from "@/lib/ui/layout";

type ArrowLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function ArrowLink({ href, children, className = "" }: ArrowLinkProps) {
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-11 w-fit items-center gap-1.5 text-sm ${textLinkClass} ${className}`.trim()}
    >
      {children}
      <IconArrowRight className="h-4 w-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5" />
    </Link>
  );
}
