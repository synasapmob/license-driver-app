import { useSyncExternalStore } from "react";

import { licences } from "./licence";

const STORAGE_KEY = "license-driver-class";
const listeners = new Set<() => void>();
const saved = localStorage.getItem(STORAGE_KEY);
// The saved class may have been taken out of the app since.
let current = licences.find(({ id }) => id === saved)?.id ?? "b";

export function saveLicence(id: string) {
  current = id;
  localStorage.setItem(STORAGE_KEY, id);
  listeners.forEach((notify) => notify());
}

export function useLicence() {
  const id = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);

      return () => listeners.delete(notify);
    },
    () => current,
  );

  return licences.find((licence) => licence.id === id)!;
}
