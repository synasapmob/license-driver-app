import { useEffect, useState } from "react";

import type { Simulation } from "./sections";

const fileOf = (id: number) => `/simulations/${id}.webm`;

/**
 * Loads the videos of a round in order while the first one is being watched, so
 * the next ones start at once. Returns where to play a video from: memory when it
 * is already there, the file itself when it is not.
 */
export function usePrefetch(simulations: Simulation[]) {
  const [loaded, setLoaded] = useState<Record<number, string>>({});

  useEffect(() => {
    const controller = new AbortController();
    const urls: string[] = [];

    const load = async () => {
      for (const { id, window: scoring } of simulations) {
        if (!scoring) continue;

        const response = await fetch(fileOf(id), { signal: controller.signal });
        // The dev server answers a missing file with the page itself.
        if (!response.headers.get("Content-Type")?.startsWith("video/")) continue;

        const video = await response.blob();
        if (controller.signal.aborted) return;

        const url = URL.createObjectURL(video);
        urls.push(url);
        setLoaded((current) => ({ ...current, [id]: url }));
      }
    };

    // A failed prefetch costs nothing: the player then reads the file.
    load().catch(() => {});

    return () => {
      controller.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
      setLoaded({});
    };
  }, [simulations]);

  return (id: number) => loaded[id] ?? fileOf(id);
}
