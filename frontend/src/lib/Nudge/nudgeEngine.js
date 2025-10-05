// src/lib/nudgeEngine.js
const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export const defaultPrefs = {
  enabled: true,
  idleMinutes: 5,
  longFocusMinutes: 25,
  maxNudgesPerHour: 5,
  engagementMode: "ENCOURAGING", // "SILENT" | "ENCOURAGING" | "MINIMAL"
  encourageEveryMinutes: 10,
  bodyDoubling: false,           // ← NEW: body-doubling session flag
};

function now() { return Date.now(); }
function minutes(ms) { return ms / 60000; }

export class NudgeEngine {
  constructor(prefs = {}) {
    this.prefs = { ...defaultPrefs, ...prefs };
    const t = now();
    this.s = {
      lastInteractionAt: t,
      lastCompletionAt: undefined,
      activeTaskId: null,
      completionsInWindow: 0,
      tasksAddedInWindow: 0,
      nudgesInLastHour: 0,
      focusStartAt: t,
      idleCycleOpen: true,       // ← NEW: allow one idle nudge per inactivity cycle
    };
    this.sessionStartAt = t;
    this.lastBreakSuggestAt = undefined;
    this.lastEncouragementAt = undefined;
  }

  getElapsedMs() { return now() - this.sessionStartAt; }
  setMode(mode) { this.prefs.engagementMode = mode; }
  setBodyDoubling(active) { this.prefs.bodyDoubling = !!active; } // ← NEW

  recordInteraction() {
    this.s.lastInteractionAt = now();
    this.s.idleCycleOpen = true;          // ← reset cycle when any activity happens
  }

  recordTaskCreated() {
    this.s.tasksAddedInWindow += 1;
  }

  recordTaskCompleted() {
    this.s.completionsInWindow += 1;
    if (this.prefs.engagementMode === "ENCOURAGING") {
      return this._makeCelebrateProgress();
    }
    return null;
  }

  setActiveTask(taskId = null) {
    this.s.activeTaskId = taskId;
    if (taskId) this.s.focusStartAt = now();
  }

  tick() {
    if (!this.prefs.enabled) return null;

    // ===== BODY-DOUBLING LOGIC (independent of engagement mode) =====
    if (this.prefs.bodyDoubling) {
      const idleMins = minutes(now() - this.s.lastInteractionAt);
      if (idleMins >= this.prefs.idleMinutes && this.s.idleCycleOpen) {
        this.s.idleCycleOpen = false; // emit once per idle cycle
        return this._emit(this._makeBodyIdleNudge());
      }
      return null; // in body-doubling, do not emit other nudges
    }

    // ===== NORMAL MODE LOGIC =====
    const mode = this.prefs.engagementMode;

    // SILENT: no prompts
    if (mode === "SILENT") return null;

    // throttle
    if (this.s.nudgesInLastHour >= this.prefs.maxNudgesPerHour) {
      return mode === "ENCOURAGING" ? this._emit(this._makeSessionWrap()) : null;
    }

    const idleMins = minutes(now() - this.s.lastInteractionAt);
    const hasActive = !!this.s.activeTaskId;

    // MINIMAL: only idle nudges, 1 per inactivity cycle
    if (mode === "MINIMAL") {
      if (hasActive && idleMins >= this.prefs.idleMinutes && this.s.idleCycleOpen) {
        this.s.idleCycleOpen = false;
        return this._emit(this._makeIdleNudge());
      }
      return null;
    }

    // ENCOURAGING
    if (mode === "ENCOURAGING") {
      // encouragement cadence (if recently active)
      const activeRecently = idleMins < 2;
      const dueEnc = activeRecently &&
        (!this.lastEncouragementAt || minutes(now() - this.lastEncouragementAt) >= this.prefs.encourageEveryMinutes);
      if (dueEnc && hasActive) {
        this.lastEncouragementAt = now();
        return this._emit(this._makeEncouragement());
      }

      // idle nudge (1 per inactivity cycle)
      if (hasActive && idleMins >= this.prefs.idleMinutes && this.s.idleCycleOpen) {
        this.s.idleCycleOpen = false;
        return this._emit(this._makeIdleNudge());
      }

      // long-focus break (with cooldown)
      if (hasActive && this.s.focusStartAt) {
        const focusMins = minutes(now() - this.s.focusStartAt);
        const cooldownPassed = !this.lastBreakSuggestAt || minutes(now() - this.lastBreakSuggestAt) >= 25;
        if (focusMins >= this.prefs.longFocusMinutes && cooldownPassed) {
          this.lastBreakSuggestAt = now();
          return this._emit(this._makeTakeBreak());
        }
      }

      // overwhelm
      if (this.s.tasksAddedInWindow >= 5 && this.s.completionsInWindow === 0) {
        this.s.tasksAddedInWindow = 0;
        return this._emit(this._makeReduceOverwhelm());
      }
    }

    return null;
  }

  pruneWindows() {
    this.s.completionsInWindow = Math.max(0, this.s.completionsInWindow - 1);
    this.s.tasksAddedInWindow = Math.max(0, this.s.tasksAddedInWindow - 1);
    this.s.nudgesInLastHour = Math.max(0, this.s.nudgesInLastHour - 1);
  }

  _emit(n) {
    if (!n) return null;
    this.s.nudgesInLastHour += 1;
    return n;
  }

  // ===== NUDGE BUILDERS =====
  _makeBodyIdleNudge() {
    return {
      id: `n-${rid()}`,
      kind: "IDLE_NUDGE",
      title: "Quick check-in",
      message: "Want to take a short break?",
      cta: { label: "Continue", action: "CONTINUE" }, // ← matches acceptance
      createdAt: now(),
    };
  }

  _makeCelebrateProgress() {
    return {
      id: `n-${rid()}`,
      kind: "CELEBRATE_PROGRESS",
      title: "Nice! Task completed 🎉",
      message: "Momentum looks good. Want to keep the streak going?",
      cta: { label: "Continue", action: "CONTINUE" },
      createdAt: now(),
    };
  }

  _makeEncouragement() {
    return {
      id: `n-${rid()}`,
      kind: "ENCOURAGEMENT",
      title: "Nice progress 👍",
      message: "Steady steps add up. Keep cruising or take a tiny breather.",
      cta: { label: "Start 2-min break", action: "TAKE_2_MIN_BREAK" },
      createdAt: now(),
    };
  }

  _makeIdleNudge() {
    return {
      id: `n-${rid()}`,
      kind: "IDLE_NUDGE",
      title: "Quick check-in",
      message: "Noticed a pause. Fancy a 2-minute reset or jump back in?",
      cta: { label: "Start 2-min break", action: "TAKE_2_MIN_BREAK" },
      createdAt: now(),
    };
  }

  _makeTakeBreak() {
    return {
      id: `n-${rid()}`,
      kind: "TAKE_BREAK",
      title: "Great focus 👏",
      message: "You’ve been on task a while. A tiny stretch break could boost your next sprint.",
      cta: { label: "Start 2-min break", action: "TAKE_2_MIN_BREAK" },
      createdAt: now(),
    };
  }

  _makeReduceOverwhelm() {
    return {
      id: `n-${rid()}`,
      kind: "REDUCE_OVERWHELM",
      title: "Let’s keep it simple",
      message: "Lots of tasks added. Pick one ‘focus task’ for the next 10 minutes.",
      cta: { label: "Open prioritizer", action: "OPEN_PRIORITIZER" },
      createdAt: now(),
    };
  }

  _makeSessionWrap() {
    return {
      id: `n-${rid()}`,
      kind: "SESSION_WRAP",
      title: "Wrap-up suggestion",
      message: "You’ve had a few nudges. Want a quick win: capture next steps and close the loop?",
      cta: { label: "Wrap up", action: "WRAP_UP" },
      createdAt: now(),
    };
  }
}
