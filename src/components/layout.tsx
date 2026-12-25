import type { ComponentProps } from "react";
import { tv } from "tailwind-variants";

const flex = tv({ base: "flex" });
const center = tv({ base: "flex items-center justify-center" });

export function Flex({ className, ...props }: ComponentProps<"div">) {
  return <div className={flex({ className })} {...props} />;
}

export function Center({ className, ...props }: ComponentProps<"div">) {
  return <div className={center({ className })} {...props} />;
}
