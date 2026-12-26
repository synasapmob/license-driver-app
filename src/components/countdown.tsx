import { useEffect, useEffectEvent, useState } from "react";
import { tv } from "tailwind-variants";

const clock = tv({
  base: "text-2xl font-bold tabular-nums",
  variants: { ending: { true: "text-question", false: "text-frame" } },
});

interface CountdownProps {
  minutes: number;
  onEnd: () => void;
}

/** The time left in a mock exam. It turns red in the last minute. */
export function Countdown({ minutes, onEnd }: CountdownProps) {
  // Count to a fixed moment: timers of a tab in the background run late.
  const [deadline] = useState(() => Date.now() + minutes * 60_000);
  const [left, setLeft] = useState(minutes * 60);

  const tick = useEffectEvent(() => {
    const seconds = Math.max(Math.ceil((deadline - Date.now()) / 1000), 0);

    setLeft(seconds);
    if (seconds === 0) onEnd();
  });
  useEffect(() => {
    const timer = setInterval(() => tick(), 250);

    return () => clearInterval(timer);
  }, []);

  return (
    <p role="timer" className={clock({ ending: left <= 60 })}>
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </p>
  );
}
