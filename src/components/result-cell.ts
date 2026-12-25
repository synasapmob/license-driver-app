import { tv } from "tailwind-variants";

/** One numbered cell in the side panel of a session. */
export const resultCell = tv({
  base: "flex h-10 items-center justify-between rounded-sm border px-2",
  variants: {
    state: {
      open: "border-ink/60 bg-cell",
      right: "border-right-ink bg-right",
      wrong: "border-wrong-ink bg-wrong",
    },
    current: { true: "ring-3 ring-frame" },
  },
});
