// src/app/scripts/simulateNudges.js
import { NudgeEngine, defaultPrefs } from "../../lib/nudgeEngine.js";

// --- fake clock helpers ---
const realNow = Date.now;
let T = 0; // ms
Date.now = () => T;
const advanceMin = (m) => (T += m * 60 * 1000);
const stamp = () => {
  const mm = Math.floor(T / 60000);
  const ss = Math.floor((T % 60000) / 1000);
  return `${mm}:${String(ss).padStart(2, "0")}`;
};

const logNudge = (n) => {
  if (!n) return;
  console.log(`[${stamp()}] -> ${n.kind} | ${n.title} | ${n.message}`);
};

async function main() {
  console.log("=== Sim: Encouraging Mode ===");
  const eng = new NudgeEngine({
    ...defaultPrefs,
    engagementMode: "ENCOURAGING",
    encourageEveryMinutes: 10,
    idleMinutes: 5,
    longFocusMinutes: 25,
  });

  eng.setActiveTask("essay");
  logNudge(eng.tick());                 // ENCOURAGEMENT (first cadence)
  logNudge(eng.recordTaskCompleted());  // CELEBRATE_PROGRESS

  advanceMin(25);
  logNudge(eng.tick());                 // TAKE_BREAK

  for (let i = 0; i < 5; i++) eng.recordTaskCreated();
  logNudge(eng.tick());                 // REDUCE_OVERWHELM

  eng.s.nudgesInLastHour = eng.prefs.maxNudgesPerHour;
  logNudge(eng.tick());                 // SESSION_WRAP (encouraging only)

  console.log("\n=== Sim: Minimal Mode (inactivity only) ===");
  const min = new NudgeEngine({ ...defaultPrefs, engagementMode: "MINIMAL", idleMinutes: 5 });
  min.setActiveTask("math");
  advanceMin(6);
  logNudge(min.tick());                 // IDLE_NUDGE
  logNudge(min.recordTaskCompleted());  // null (no celebration)

  console.log("\n=== Sim: Silent Mode (no prompts) ===");
  const silent = new NudgeEngine({ ...defaultPrefs, engagementMode: "SILENT" });
  silent.setActiveTask("reading");
  advanceMin(30);
  logNudge(silent.tick());              // null
}

main().finally(() => { Date.now = realNow; });
