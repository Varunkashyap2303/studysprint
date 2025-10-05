// src/components/nudges/NudgeProviderHeadless.jsx
"use client";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { createNudgeService } from "@/lib/Nudge/nudgeService";

const NudgeCtx = createContext(null);
export function useNudges() {
  const ctx = useContext(NudgeCtx);
  if (!ctx)
    throw new Error("useNudges must be used within <NudgeProviderHeadless>");
  return ctx;
}

export default function NudgeProviderHeadless({ children, onNudge, prefs }) {
  const serviceRef = useRef(null);

  useEffect(() => {
    serviceRef.current = createNudgeService(prefs);
    const unsubscribe = serviceRef.current.subscribe(onNudge || (() => {}));
    serviceRef.current.start();

    const onAny = () => serviceRef.current.recordInteraction();
    window.addEventListener("mousemove", onAny, { passive: true });
    window.addEventListener("keydown", onAny, { passive: true });
    window.addEventListener("scroll", onAny, { passive: true });
    window.addEventListener("click", onAny, { passive: true });

    return () => {
      unsubscribe();
      serviceRef.current.stop();
      window.removeEventListener("mousemove", onAny);
      window.removeEventListener("keydown", onAny);
      window.removeEventListener("scroll", onAny);
      window.removeEventListener("click", onAny);
    };
  }, [prefs, onNudge]);

  const api = useMemo(
    () => ({
      recordTaskCreated: () => serviceRef.current?.recordTaskCreated(),
      recordTaskCompleted: () => serviceRef.current?.recordTaskCompleted(),
      setActiveTask: (id) => serviceRef.current?.setActiveTask(id),
      setMode: (m) => serviceRef.current?.setMode(m),
      setEnabled: (b) => serviceRef.current?.setEnabled(b),
      setBodyDoubling: (b) => serviceRef.current?.setBodyDoubling(b), // <- NEW
      recordInteraction: () => serviceRef.current?.recordInteraction(), // <- NEW
      getElapsedMs: () => serviceRef.current?.getElapsedMs() ?? 0,
      getMode: () => serviceRef.current?.getMode() ?? "ENCOURAGING",
    }),
    []
  );

  return <NudgeCtx.Provider value={api}>{children}</NudgeCtx.Provider>;
}
