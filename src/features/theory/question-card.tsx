import { tv } from "tailwind-variants";

import { Flex } from "../../components/layout";
import { CriticalBadge } from "./critical-badge";
import type { Question } from "./sections";

const answerRow = tv({
  base: "flex w-full gap-3 rounded-md border px-3 py-1.5 text-left text-lg leading-snug",
  variants: {
    state: {
      open: "border-transparent hover:border-frame hover:bg-desk",
      picked: "border-frame bg-cell",
      right: "border-right-ink bg-right font-bold",
      wrong: "border-wrong-ink bg-wrong",
      idle: "border-transparent text-muted",
    },
  },
});

interface QuestionCardProps {
  question: Question;
  /** Whether a wrong answer here fails the whole paper for this class. */
  critical: boolean;
  note?: string;
  chosen?: number;
  /** Whether to show the right answer, which also locks the question. */
  revealed: boolean;
  onChoose: (answer: number) => void;
}

export function QuestionCard({
  question,
  critical,
  note,
  chosen,
  revealed,
  onChoose,
}: QuestionCardProps) {
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3 lg:px-5">
        <Flex className="shrink-0 items-center gap-3">
          <h2 className="font-title text-xl font-bold text-frame">
            Câu {question.id}
          </h2>

          {critical && <CriticalBadge />}

          <p role="status" className="ml-auto text-lg font-bold">
            {revealed &&
              (chosen === question.correct
                ? "Đúng rồi."
                : `${chosen ? "Sai" : "Chưa làm"}. Đáp án đúng là ${question.correct}.`)}
          </p>
        </Flex>

        <p className="max-w-[60rem] shrink-0 text-xl leading-snug font-bold text-question">
          {question.text}
        </p>

        {/* The picture gives up its height first, so the answers stay in view. */}
        {question.images.map((name) => (
          <img
            key={name}
            src={`/questions/${name}`}
            alt={`Hình của câu ${question.id}`}
            className="max-h-[45dvh] shrink lg:min-h-20 self-start object-cover"
          />
        ))}

        <ol className="max-w-[60rem] shrink-0 space-y-1">
          {question.answers.map((answer, index) => {
            const number = index + 1;

            return (
              <li key={number}>
                <button
                  disabled={revealed}
                  aria-pressed={number === chosen}
                  onClick={() => onChoose(number)}
                  className={answerRow({
                    state: revealed
                      ? number === question.correct
                        ? "right"
                        : number === chosen
                          ? "wrong"
                          : "idle"
                      : number === chosen
                        ? "picked"
                        : "open",
                  })}
                >
                  <span className="font-bold">{number}.</span>

                  <span>{answer}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {note && (
        <Flex className="shrink-0 gap-2 px-4 pb-2 leading-snug lg:px-5">
          <span className="shrink-0 font-bold text-frame">Mẹo nhớ:</span>

          <p className="whitespace-pre-line text-muted">{note}</p>
        </Flex>
      )}
    </>
  );
}
