import Link from "next/link";
import { TrackedLink, type LinkTracking } from "@/components/analytics/TrackedLink";
import type { ComponentProps } from "react";
import {
  buttonClass,
  type ButtonSize,
  type ButtonVariant,
} from "@/lib/ui/buttonClasses";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Optional product analytics for this link (renders a client link). */
  track?: LinkTracking;
};

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  track,
  ...props
}: ButtonLinkProps) {
  const classes = [buttonClass({ variant, size, fullWidth }), className]
    .filter(Boolean)
    .join(" ");

  if (track && typeof props.href === "string") {
    return <TrackedLink {...props} href={props.href} track={track} className={classes} />;
  }
  return <Link {...props} className={classes} />;
}
