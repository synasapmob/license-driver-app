import type { PropsWithChildren } from "react";
import { tv } from "tailwind-variants";

import { Flex } from "../../components/layout";
import { type Attempt, MAX_SCORE } from "./score";
import type { Simulation } from "./sections";

const points = tv({
  base: "rounded-md border px-3 py-1.5 font-bold tabular-nums",
  variants: {
    scored: {
      true: "border-right-ink bg-right",
      false: "border-wrong-ink bg-wrong",
    },
  },
});

const seconds = (value: number) => value.toFixed(1).replace(".", ",");

/** How a press compares with the moment the danger could first be seen. */
function describe({ pressedAt }: Attempt, [start, end]: [number, number]) {
  if (pressedAt === undefined) return "Bạn không bấm.";
  if (pressedAt < start) return `Bấm sớm ${seconds(start - pressedAt)} giây.`;
  if (pressedAt > end) return `Bấm trễ ${seconds(pressedAt - end)} giây.`;

  return `Bấm sau khi nguy hiểm xuất hiện ${seconds(pressedAt - start)} giây.`;
}

interface SimulationResultProps extends PropsWithChildren {
  title: string;
  simulations: Simulation[];
  attempts: Record<number, Attempt>;
}

/** The scores of a finished round. The buttons for the next one are children. */
export function SimulationResult({
  title,
  simulations,
  attempts,
  children,
}: SimulationResultProps) {
  const done = simulations.filter(({ id }) => attempts[id]);
  const total = done.reduce((sum, { id }) => sum + attempts[id].score, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-8">
      <header className="space-y-1">
        <h1 className="font-title text-4xl font-bold text-frame">Kết quả</h1>

        <p className="text-muted">{title}</p>
      </header>

      <p className="text-2xl font-bold tabular-nums">
        Được {total}/{done.length * MAX_SCORE} điểm
        {done.length < simulations.length &&
          `, chưa làm ${simulations.length - done.length} tình huống`}
      </p>

      <Flex className="flex-wrap gap-2">{children}</Flex>

      <ul className="divide-y divide-line rounded-lg border-2 border-frame bg-white">
        {done.map(({ id, title: name, window: scoring }) => (
          <li key={id}>
            <Flex className="items-center justify-between gap-4 px-5 py-3">
              <div className="space-y-1">
                <h2 className="text-lg leading-snug font-bold">
                  Tình huống {id}: {name}
                </h2>

                {scoring && (
                  <p className="text-muted">{describe(attempts[id], scoring)}</p>
                )}
              </div>

              <p className={points({ scored: attempts[id].score > 0 })}>
                {attempts[id].score}/{MAX_SCORE}
              </p>
            </Flex>
          </li>
        ))}
      </ul>
    </div>
  );
}
