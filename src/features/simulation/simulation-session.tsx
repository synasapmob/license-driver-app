import { useEffect, useEffectEvent, useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router";

import { Button } from "../../components/button";
import { Countdown } from "../../components/countdown";
import { Flex } from "../../components/layout";
import { resultCell } from "../../components/result-cell";
import { confirmHandIn, EXAM_SLUG } from "../../lib/exam";
import { newSeed } from "../../lib/shuffle";
import { type Attempt, MAX_SCORE } from "./score";
import {
  EXAM_MINUTES,
  findSimulationSection,
  RANDOM_SLUG,
  type Simulation,
  type SimulationSection,
} from "./sections";
import { SimulationPlayer } from "./simulation-player";
import { SimulationResult } from "./simulation-result";
import { usePrefetch } from "./use-prefetch";

export function SimulationSessionRoute() {
  const { slug } = useParams();
  const [search] = useSearchParams();
  const seed = Number(search.get("luot")) || 0;
  const section = findSimulationSection(slug, seed);

  if (!section) {
    return <Navigate to="/mo-phong" replace />;
  }

  return <SimulationSession key={`${slug}-${seed}`} section={section} />;
}

interface SimulationSessionProps {
  section: SimulationSection;
}

function SimulationSession({ section }: SimulationSessionProps) {
  const title = `${section.label}: ${section.title}`;
  const isExam = section.slug === EXAM_SLUG;
  const navigate = useNavigate();

  // One round, kept only while it is open. Redoing the missed ones narrows it.
  const [all] = useState(section.simulations);
  const [simulations, setSimulations] = useState(all);
  const [attempts, setAttempts] = useState<Record<number, Attempt>>({});
  const [index, setIndex] = useState(0);
  const [replays, setReplays] = useState(0);
  const [finished, setFinished] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const sourceOf = usePrefetch(all);

  const simulation = simulations[index];
  const done = simulations.filter(({ id }) => attempts[id]);
  const missed = done.filter(({ id }) => attempts[id].score === 0);

  // A mock exam is reviewed on the videos themselves, so only practice has a result.
  const showResult = finished && !isExam;
  const graded = !isExam || finished;

  const start = (items: Simulation[]) => {
    setSimulations(items);
    setAttempts({});
    setIndex(0);
    setFinished(false);
  };

  const handIn = () => {
    // One without a press scores nothing, as in the real test.
    setAttempts(
      Object.fromEntries(
        simulations.map(({ id }) => [id, attempts[id] ?? { score: 0 }]),
      ),
    );
    setFinished(true);
  };

  const goTo = (position: number) => {
    if (simulations[position]) setIndex(position);
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (showResult || event.metaKey || event.ctrlKey || event.altKey) return;
    if (!event.key.startsWith("Arrow")) return;

    event.preventDefault();
    goTo(index + (/Right|Down/.test(event.key) ? 1 : -1));
  });
  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (showResult) {
    return (
      <SimulationResult title={title} simulations={simulations} attempts={attempts}>
        {missed.length > 0 && (
          <Button tone="primary" onClick={() => start(missed)}>
            Làm lại {missed.length} tình huống 0 điểm
          </Button>
        )}

        <Button onClick={() => start(all)}>Làm lại từ đầu</Button>

        {done.length < simulations.length && (
          <Button
            onClick={() => {
              setIndex(simulations.findIndex(({ id }) => !attempts[id]));
              setFinished(false);
            }}
          >
            Làm tiếp
          </Button>
        )}

        {section.slug === RANDOM_SLUG && (
          <Button
            onClick={() => navigate(`/mo-phong/${RANDOM_SLUG}?luot=${newSeed()}`)}
          >
            Lượt khác
          </Button>
        )}

        <Button onClick={() => navigate("/mo-phong")}>Về danh sách chương</Button>
      </SimulationResult>
    );
  }

  return (
    <div className="grid gap-3 p-3 lg:h-dvh lg:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="flex min-h-0 flex-col overflow-hidden rounded-lg border-4 border-frame bg-white">
        <SimulationPlayer
          key={`${simulation.id}-${replays}`}
          simulation={simulation}
          source={sourceOf(simulation.id)}
          attempt={attempts[simulation.id]}
          graded={graded}
          onAttempt={(attempt) =>
            setAttempts({ ...attempts, [simulation.id]: attempt })
          }
          replayLabel={isExam ? "Xem lại" : "Làm lại"}
          onReplay={() => {
            // The score of a mock exam stays: this only plays the video again.
            if (!isExam) {
              const { [simulation.id]: _, ...others } = attempts;
              setAttempts(others);
            }

            setReplays(replays + 1);
          }}
          onPrevious={index > 0 ? () => goTo(index - 1) : undefined}
          onNext={
            index < simulations.length - 1 ? () => goTo(index + 1) : undefined
          }
        />
      </section>

      <aside className="flex min-h-0 flex-col gap-3 rounded-lg border-2 border-line bg-white p-3">
        <header className="space-y-1">
          <h1 className="font-title text-xl leading-tight font-bold text-frame">
            {title}
          </h1>

          <Flex className="items-center justify-between gap-3">
            <p className="tabular-nums">
              Đã làm {done.length}/{simulations.length}
            </p>

            {!graded && (
              <Countdown
                minutes={EXAM_MINUTES}
                onEnd={() => {
                  setTimedOut(true);
                  handIn();
                }}
              />
            )}
          </Flex>

          {timedOut && (
            <p className="font-bold text-question">Hết giờ, app đã tự nộp bài.</p>
          )}
        </header>

        <div className="grid max-h-72 min-h-0 flex-1 auto-rows-min grid-cols-2 gap-1.5 overflow-y-auto p-1 lg:max-h-none">
          {simulations.map(({ id }, position) => (
            <button
              key={id}
              onClick={() => setIndex(position)}
              className={resultCell({
                state:
                  !attempts[id] || !graded
                    ? "open"
                    : attempts[id].score > 0
                      ? "right"
                      : "wrong",
                current: position === index,
              })}
            >
              <span className="font-bold tabular-nums">{id}</span>

              {attempts[id] && (
                <span className="text-sm tabular-nums">
                  {graded ? `${attempts[id].score}/${MAX_SCORE}` : "Xong"}
                </span>
              )}
            </button>
          ))}
        </div>

        <Button
          tone="primary"
          onClick={() => {
            if (!graded) {
              if (confirmHandIn(simulations.length - done.length)) handIn();

              return;
            }

            // Reviewed already, or nothing to review: just leave.
            if (isExam || done.length === 0) {
              navigate("/mo-phong");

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
