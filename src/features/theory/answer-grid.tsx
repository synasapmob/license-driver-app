import { useEffect, useRef } from "react";
import { tv } from "tailwind-variants";

import { Flex } from "../../components/layout";
import { resultCell } from "../../components/result-cell";
import type { Question } from "./sections";

const tick = tv({
  base: "size-3 border border-ink/70 bg-white",
  variants: { chosen: { true: "bg-ink" } },
});

interface AnswerGridProps {
  questions: Question[];
  answers: Record<number, number>;
  current: number;
  /** Colour the cells by result. Off while a mock exam is being taken. */
  graded: boolean;
  /** Number the cells 1, 2, 3 instead of by question id. */
  numberByOrder: boolean;
  onSelect: (index: number) => void;
}

export function AnswerGrid({
  questions,
  answers,
  current,
  graded,
  numberByOrder,
  onSelect,
}: AnswerGridProps) {
  const currentCell = useRef<HTMLButtonElement>(null);

  // Scroll the grid alone: scrollIntoView would also move the page on a phone.
  useEffect(() => {
    const cell = currentCell.current;
    const grid = cell?.parentElement;
    grid?.scrollTo({ top: cell!.offsetTop - grid.clientHeight / 2 });
  }, [current]);

  return (
    <div className="relative grid max-h-72 min-h-0 flex-1 auto-rows-min grid-cols-2 gap-1.5 overflow-y-auto p-1 lg:max-h-none">
      {questions.map((question, index) => {
        const chosen = answers[question.id];

        return (
          <button
            key={question.id}
            ref={index === current ? currentCell : undefined}
            onClick={() => onSelect(index)}
            className={resultCell({
              state:
                !chosen || !graded
                  ? "open"
                  : chosen === question.correct
                    ? "right"
                    : "wrong",
              current: index === current,
            })}
          >
            <span className="font-bold tabular-nums">
              {numberByOrder ? index + 1 : question.id}
            </span>

            <Flex className="gap-1">
              {question.answers.map((_, answer) => (
                <span key={answer} className={tick({ chosen: chosen === answer + 1 })} />
              ))}
            </Flex>
          </button>
        );
      })}
    </div>
  );
}
