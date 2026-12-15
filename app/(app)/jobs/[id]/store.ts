"use client";

import { useSyncExternalStore } from "react";
import type { JobState } from "@/lib/job.example";

// shortcut: o estado do trabalho fica em sessionStorage (por aba) até a LT-09 trazer o banco.
export const jobKey = (id: string) => `timeinline:job:${id}`;

const noop = () => () => {};

function parse(raw: string, id: string): JobState | null {
  try {
    const s = JSON.parse(raw) as JobState;
    return s && s.jobId === id && typeof s.status === "string" && Array.isArray(s.items) ? s : null;
  } catch {
    return null;
  }
}

export function saveJob(s: JobState) {
  try {
    sessionStorage.setItem(jobKey(s.jobId), JSON.stringify(s));
  } catch {} // modo privado ou cota cheia: a demo segue sem persistir
}

/** `undefined` = ainda no servidor/hidratando; `null` = nada guardado; senão o estado guardado. */
export function useStoredJob(id: string): JobState | null | undefined {
  const raw = useSyncExternalStore(
    noop,
    () => {
      try {
        return sessionStorage.getItem(jobKey(id)) ?? "";
      } catch {
        return "";
      }
    },
    () => null,
  );
  return raw === null ? undefined : raw ? parse(raw, id) : null;
}
