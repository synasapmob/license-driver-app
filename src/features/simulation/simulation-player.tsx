import {
  type PropsWithChildren,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { tv } from "tailwind-variants";

import { Button } from "../../components/button";
import { Center, Flex } from "../../components/layout";
import { type Attempt, MAX_SCORE, scorePress } from "./score";
import type { Simulation } from "./sections";

/** Every video opens with a 3-2-1 card. A press during it does not count. */
const COUNTDOWN = 3.2;

const band = tv({
  base: "absolute inset-y-0",
  variants: {
    points: {
      5: "bg-green-700",
      4: "bg-lime-500",
      3: "bg-yellow-400",
      2: "bg-orange-500",
      1: "bg-red-600",
    },
  },
});

interface ControlsProps extends PropsWithChildren {
  /** Missing on the first and the last one of the round. */
  onPrevious?: () => void;
  onNext?: () => void;
}

/** The bottom row, with the main button of the moment in its centre. */
function Controls({ onPrevious, onNext, children }: ControlsProps) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] gap-2 border-t border-line p-2">
      <Button
        disabled={!onPrevious}
        onClick={onPrevious}
        className="justify-self-start"
      >
        Trước
      </Button>

      <Flex>{children}</Flex>

      <Button
        tone="primary"
        disabled={!onNext}
        onClick={onNext}
        className="justify-self-end"
      >
        Tiếp
      </Button>
    </div>
  );
}

interface SimulationPlayerProps extends Omit<ControlsProps, "children"> {
  simulation: Simulation;
  source: string;
  attempt?: Attempt;
  /** Off while a mock exam is being taken: no score and no title, which tells the danger. */
  graded: boolean;
  onAttempt: (attempt: Attempt) => void;
  replayLabel: string;
  onReplay: () => void;
}

/** Plays at once. Only the first press counts, and the video goes on after it. */
export function SimulationPlayer({
  simulation,
  source,
  attempt,
  graded,
  onAttempt,
  replayLabel,
  onReplay,
  onPrevious,
  onNext,
}: SimulationPlayerProps) {
  const { id, title, window: scoring } = simulation;
  const video = useRef<HTMLVideoElement>(null);
  // Keep the first source: a prefetch that ends now must not restart the video.
  const [src] = useState(source);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const press = () => {
    const pressedAt = video.current?.currentTime ?? 0;
    if (!scoring || attempt || pressedAt < COUNTDOWN) return;

    onAttempt({ score: scorePress(pressedAt, scoring), pressedAt });
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.code !== "Space") return;

    // Space would also scroll the page or click the focused button.
    event.preventDefault();
    if (!event.repeat) press();
  });
  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!scoring || failed) {
    return (
      <>
        <Center className="min-h-80 flex-1 flex-col gap-2 p-6 text-center">
          <h2 className="text-xl font-bold">Chưa có video tình huống {id}</h2>

          <p className="max-w-md text-muted">
            Chạy python3 scripts/download-simulations.py để tải video và mốc chấm
            điểm.
          </p>
        </Center>

        <Controls onPrevious={onPrevious} onNext={onNext} />
      </>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Center className="bg-black lg:min-h-0 lg:flex-1 lg:[container-type:size]">
        {/* The file is 1326x798 with the title printed over its top 78 pixels and
            24 black ones at the bottom. Show only what is between them. */}
        <div className="relative aspect-[1326/696] w-full overflow-hidden lg:w-[min(100cqw,calc(100cqh*1326/696))]">
          <video
            ref={video}
            src={src}
            autoPlay
            muted
            playsInline
            onLoadedMetadata={(event) =>
              setDuration(event.currentTarget.duration)
            }
            onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
            onError={() => setFailed(true)}
            onEnded={() => {
              if (!attempt) onAttempt({ score: 0 });
            }}
            className="absolute -top-[11.21%] w-full max-w-none"
          />
        </div>
      </Center>

      <div className="relative h-4 bg-line">
        <div
          className="absolute inset-y-0 left-0 bg-frame"
          style={{ width: `${(time / duration) * 100 || 0}%` }}
        />

        {attempt && duration > 0 && (
          <>
            {graded &&
              ([5, 4, 3, 2, 1] as const).map((points, index) => {
                const width = (scoring[1] - scoring[0]) / MAX_SCORE;

                return (
                  <div
                    key={points}
                    className={band({ points })}
                    style={{
                      left: `${((scoring[0] + width * index) / duration) * 100}%`,
                      width: `${(width / duration) * 100}%`,
                    }}
                  />
                );
              })}

            {attempt.pressedAt !== undefined && (
              <div
                className="absolute -top-3 bottom-0 w-1 bg-question"
                style={{ left: `${(attempt.pressedAt / duration) * 100}%` }}
              >
                <div className="h-3 w-4 bg-question" />
              </div>
            )}
          </>
        )}
      </div>

      <Flex className="min-h-24 items-center justify-between gap-6 px-4 py-3">
        <div className="space-y-1">
          <h2 className="font-title text-xl font-bold text-frame">
            Tình huống {id}
          </h2>

          {graded && <p className="text-lg leading-snug">{title}</p>}
        </div>

        {graded && attempt && (
          <p className="shrink-0 text-2xl font-bold tabular-nums">
            {attempt.score}/{MAX_SCORE} điểm
          </p>
        )}
      </Flex>

      <Controls onPrevious={onPrevious} onNext={onNext}>
        {graded && attempt ? (
          <Button
            // It takes the place of the stop button, so a double click on that
            // one must not throw the new score away.
            onClick={(event) => {
              if (event.detail < 2) onReplay();
            }}
            className="lg:min-w-48"
          >
            {replayLabel}
          </Button>
        ) : (
          <Button
            tone="primary"
            disabled={attempt !== undefined}
            onClick={press}
            className="lg:min-w-48"
          >
            Dừng lại (SPACE)
          </Button>
        )}
      </Controls>
    </div>
  );
}
