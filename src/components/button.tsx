import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";

export const button = tv({
  base: "inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-base font-bold disabled:cursor-not-allowed disabled:opacity-45",
  variants: {
    tone: {
      primary: "border-banner-deep bg-banner text-white hover:bg-banner-deep",
      plain: "border-line bg-white text-ink hover:border-frame",
    },
  },
  defaultVariants: { tone: "plain" },
});

interface ButtonProps
  extends ComponentProps<"button">,
    VariantProps<typeof button> {}

export function Button({ tone, className, ...props }: ButtonProps) {
  return <button className={button({ tone, className })} {...props} />;
}
