import Link from "next/link";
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
};

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: ButtonLinkProps) {
  const classes = [buttonClass({ variant, size, fullWidth }), className]
    .filter(Boolean)
    .join(" ");

  return <Link {...props} className={classes} />;
}
