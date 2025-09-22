// src/lib/nudgeService.js
import { NudgeEngine, defaultPrefs } from "./nudgeEngine.js";

function loadPrefs() {
  try {
    const raw = localStorage.getItem("nudge_prefs");
    return raw ? { ...defaultPrefs, ...JSON.parse(raw) } : defaultPrefs;
  } catch { return defaultPrefs; }
}
function savePrefs(p) { try { localStorage.setItem("nudge_prefs", JSON.stringify(p)); } catch {} }

export function createNudgeService(prefs = {}) {
  const engine = new NudgeEngine({ ...loadPrefs(), ...prefs });
  let tickTimer = null, pruneTimer = null;
  const subs = new Set();

  const emit = (nudge) => { if (!nudge) return; subs.forEach((cb) => cb(nudge)); };

  return {
    // lifecycle
    start() {
      if (tickTimer) return;
      tickTimer = setInterval(() => { const n = engine.tick(); if (n) emit(n); }, 5000);
      pruneTimer = setInterval(() => engine.pruneWindows(), 60_000);
    },
    stop() {
      if (tickTimer) clearInterval(tickTimer);
      if (pruneTimer) clearInterval(pruneTimer);
      tickTimer = pruneTimer = null;
    },

    // pub/sub
    subscribe(cb) { subs.add(cb); return () => subs.delete(cb); },

    // signals
    recordInteraction() { engine.recordInteraction(); },
    recordTaskCreated() { engine.recordTaskCreated(); },
    recordTaskCompleted() { const n = engine.recordTaskCompleted(); if (n) emit(n); },
    setActiveTask(taskId) { engine.setActiveTask(taskId || null); },

    // prefs / flags
    setEnabled(enabled) { engine.prefs.enabled = !!enabled; savePrefs(engine.prefs); },
    setMode(mode) { engine.setMode(mode); savePrefs(engine.prefs); },
    getMode() { return engine.prefs.engagementMode; },
    setBodyDoubling(active) { engine.setBodyDoubling(!!active); savePrefs(engine.prefs); }, // 

    // utils
    getElapsedMs() { return engine.getElapsedMs(); },
  };
}
