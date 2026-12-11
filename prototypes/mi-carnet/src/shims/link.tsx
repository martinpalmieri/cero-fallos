// Prototype-only stand-in for next/link so production components render here.
import type { AnchorHTMLAttributes } from "react";
export default function Link(
  props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string },
) {
  return <a {...props} onClick={(e) => e.preventDefault()} />;
}
