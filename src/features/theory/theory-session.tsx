import { useEffect, useEffectEvent, useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router";

import { Button } from "../../components/button";
import { Countdown } from "../../components/countdown";
import { Flex } from "../../components/layout";
import { confirmHandIn, EXAM_SLUG } from "../../lib/exam";
import type { Licence } from "../../lib/licence";
import { newSeed } from "../../lib/shuffle";
import { useLicence } from "../../lib/use-licence";
import { AnswerGrid } from "./answer-grid";
import { notes } from "./notes";
import { QuestionCard } from "./question-card";
import {
  findTheorySection,
  type Question,
  RANDOM_SLUG,
  type TheorySection,
} from "./sections";
import { TheoryResult } from "./theory-result";

export function TheorySessionRoute() {
  const { slug } = useParams();
  const [search] = useSearchParams();
  const seed = Number(search.get("luot")) || 0;
  const licence = useLicence();
  const section = findTheorySection(licence, slug, seed);

  if (!section) {
    return <Navigate to="/ly-thuyet" replace />;
  }

  return (
    <TheorySession
      key={`${licence.id}-${slug}-${seed}`}
      licence={licence}
      section={section}
    />
  );
}

interface TheorySessionProps {
  licence: Licence;
  section: TheorySection;
}

function TheorySession({ licence, section }: TheorySessionProps) {
  const title = `${section.label}: ${section.title}`;
  const isRandom = section.slug === RANDOM_SLUG;
  const isExam = section.slug === EXAM_SLUG;
  const navigate = useNavigate();

  // One round, kept only while it is open. Redoing the wrong ones narrows it.
  const [questions, setQuestions] = useState(section.questions);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const question = questions[index];
  const answered = questions.filter(({ id }) => answers[id]);
  const wrong = answered.filter(({ id, correct }) => answers[id] !== correct);

  // A mock exam is reviewed on the paper itself, so only practice has a result.
  const showResult = finished && !isExam;
  const graded = !isExam || finished;
  const revealed = isExam ? graded : answers[question.id] !== undefined;

  const start = (items: Question[]) => {
    setQuestions(items);
    setAnswers({});
    setIndex(0);
    setFinished(false);
  };

  const goTo = (next: number) =>
    setIndex(Math.min(Math.max(next, 0), questions.length - 1));

  const choose = (answer: number) => {
    if (revealed || answer > question.answers.length) return;

    setAnswers({ ...answers, [question.id]: answer });
  };

  // Same keys as the test software: digits answer, arrows move.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (showResult || event.metaKey || event.ctrlKey || event.altKey) return;

    if (/^[1-4]$/.test(event.key) && !event.repeat) choose(Number(event.key));

    if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      goTo(index + (/Right|Down/.test(event.key) ? 1 : -1));
    }
  });
  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (showResult) {
    return (
      <TheoryResult
        title={title}
        questions={questions}
        answers={answers}
        wrong={wrong}
        criticalIds={licence.criticalIds}
      >
        {wrong.length > 0 && (
          <Button tone="primary" onClick={() => start(wrong)}>
            Làm lại {wrong.length} câu sai
          </Button>
        )}

        <Button onClick={() => start(section.questions)}>Làm lại từ đầu</Button>

        {answered.length < questions.length && (
          <Button
            onClick={() => {
              setIndex(questions.findIndex(({ id }) => !answers[id]));
              setFinished(false);
            }}
          >
            Làm tiếp
          </Button>
        )}

        {isRandom && (
          <Button
            onClick={() => navigate(`/ly-thuyet/${RANDOM_SLUG}?luot=${newSeed()}`)}
          >
            Đề khác
          </Button>
        )}

        <Button onClick={() => navigate("/ly-thuyet")}>Về danh sách chương</Button>
      </TheoryResult>
    );
  }

  return (
    <div className="grid gap-3 p-3 lg:h-dvh lg:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="flex min-h-0 flex-col rounded-lg border-4 border-frame bg-white">
        <QuestionCard
          key={question.id}
          question={question}
          critical={graded && licence.criticalIds.has(question.id)}
          note={graded ? notes.get(question.id) : undefined}
          chosen={answers[question.id]}
          revealed={revealed}
          onChoose={choose}
        />

        <Flex className="items-center justify-between gap-3 border-t border-line p-2">
          <Button disabled={index === 0} onClick={() => goTo(index - 1)}>
            Trước
          </Button>

          <Button
            tone="primary"
            disabled={index === questions.length - 1}
            onClick={() => goTo(index + 1)}
          >
            Tiếp
          </Button>
        </Flex>
      </section>

      <aside className="flex min-h-0 flex-col gap-3 rounded-lg border-2 border-line bg-white p-3">
        <header className="space-y-1">
          <h1 className="font-title text-xl leading-tight font-bold text-frame">
            {title}
          </h1>

          <Flex className="items-center justify-between gap-3">
            <p className="tabular-nums">
              Đã làm {answered.length}/{questions.length}
              {graded &&
                `, đúng ${answered.length - wrong.length}, sai ${wrong.length}`}
            </p>

            {!graded && (
              <Countdown
                minutes={licence.minutes}
                onEnd={() => {
                  setTimedOut(true);
                  setFinished(true);
                }}
              />
            )}
          </Flex>

          {timedOut && (
            <p className="font-bold text-question">Hết giờ, app đã tự nộp bài.</p>
          )}
        </header>

        <AnswerGrid
          questions={questions}
          answers={answers}
          current={index}
          graded={graded}
          numberByOrder={isRandom || isExam}
          onSelect={goTo}
        />

        <Button
          tone="primary"
          onClick={() => {
            if (!graded) {
              if (confirmHandIn(questions.length - answered.length)) {
                setFinished(true);
              }

              return;
            }

            // Reviewed already, or nothing to review: just leave.
            if (isExam || answered.length === 0) {
              navigate("/ly-thuyet");

              return;
            }

            setFinished(true);
            window.scrollTo(0, 0);
          }}
        >
          {graded ? "Kết thúc" : "Nộp bài"}
        </Button>
      </aside>
    </div>
  );
}
