import type { PropsWithChildren } from "react";

import { Flex } from "../../components/layout";
import { CriticalBadge } from "./critical-badge";
import type { Question } from "./sections";

interface TheoryResultProps extends PropsWithChildren {
  title: string;
  questions: Question[];
  answers: Record<number, number>;
  wrong: Question[];
  criticalIds: ReadonlySet<number>;
}

/** What went wrong in a finished round. The buttons for the next one are children. */
export function TheoryResult({
  title,
  questions,
  answers,
  wrong,
  criticalIds,
  children,
}: TheoryResultProps) {
  const answered = questions.filter(({ id }) => answers[id]).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-8">
      <header className="space-y-1">
        <h1 className="font-title text-4xl font-bold text-frame">Kết quả</h1>

        <p className="text-muted">{title}</p>
      </header>

      <p className="text-2xl font-bold tabular-nums">
        Đúng {answered - wrong.length}/{questions.length}, sai {wrong.length}
        {answered < questions.length && `, chưa làm ${questions.length - answered}`}
      </p>

      <Flex className="flex-wrap gap-2">{children}</Flex>

      {wrong.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border-2 border-frame bg-white">
          {wrong.map((question) => (
            <li key={question.id} className="space-y-3 px-5 py-4">
              <Flex className="items-center gap-3">
                <h2 className="font-title text-xl font-bold text-frame">
                  Câu {question.id}
                </h2>

                {criticalIds.has(question.id) && <CriticalBadge />}
              </Flex>

              <p className="text-lg leading-snug font-bold text-question">
                {question.text}
              </p>

              {question.images.map((name) => (
                <img
                  key={name}
                  src={`/questions/${name}`}
                  alt={`Hình của câu ${question.id}`}
                  className="max-h-52"
                />
              ))}

              <div className="space-y-1">
                <p className="rounded-md border border-wrong-ink bg-wrong px-3 py-1.5">
                  Bạn chọn {answers[question.id]}.{" "}
                  {question.answers[answers[question.id] - 1]}
                </p>

                <p className="rounded-md border border-right-ink bg-right px-3 py-1.5 font-bold">
                  Đáp án đúng {question.correct}.{" "}
                  {question.answers[question.correct - 1]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
