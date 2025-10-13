const DASHBOARD_KEY = "studyHub.dashboard.v1";
const DASHBOARD_VERSION = "v1";

// --- utils ---
function storageAvailable() {
  try {
    localStorage.setItem("__ls_t__", "1");
    localStorage.removeItem("__ls_t__");
    return true;
  } catch {
    return false;
  }
}
function readJSON(key, fallback) {
  if (!storageAvailable()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  if (!storageAvailable()) return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
function clamp(n, min, max) {
  n = Number(n);
  if (!Number.isFinite(n)) return min;
  return Math.min(Math.max(n, min), max);
}
function toInt(n) {
  n = Number(n);
  if (!Number.isFinite(n)) return 0;
  return Math.trunc(n);
}

// --- internal shape (raw numbers used to derive display values) ---
/*
{
  version: "v1",
  lastUpdatedTs: 0,                        // UNIX ms
  quizzesThisWeek: 0,                      // count this week
  totalStudyTimeMin: 0,                    // minutes
  dayStreak: 0,                            // consecutive days
  // average quiz score bookkeeping
  quizScoreSum: 0,                         // sum of % scores (e.g., 82 means 82%)
  quizScoreCount: 0,                       // number of quizzes
  // completion bookkeeping
  totalQuizQuestionsCompleted: 0,          // total quiz questions completed
  totalFlashcardsCount: 0,                 // total flashcards created/available
  // streak helper
  __lastStudyDayISO: null                  // private: last study day (ISO at 00:00)
}
*/
const INTERNAL_DEFAULTS = {
  version: DASHBOARD_VERSION,
  lastUpdatedTs: 0,
  quizzesThisWeek: 0,
  totalStudyTimeMin: 0,
  dayStreak: 0,
  quizScoreSum: 0,
  quizScoreCount: 0,
  totalQuizQuestionsCompleted: 0,
  totalFlashcardsCount: 0,
  __lastStudyDayISO: null,
};

// Normalize internal record (type safety + bounds)
function normalizeInternal(input = {}) {
  const src = { ...INTERNAL_DEFAULTS, ...(input || {}) };
  return {
    version: DASHBOARD_VERSION,
    lastUpdatedTs: Number.isFinite(src.lastUpdatedTs)
      ? src.lastUpdatedTs
      : Date.now(),
    quizzesThisWeek: clamp(src.quizzesThisWeek, 0, 9999),
    totalStudyTimeMin: clamp(src.totalStudyTimeMin, 0, 999999),
    dayStreak: clamp(src.dayStreak, 0, 9999),
    quizScoreSum: clamp(src.quizScoreSum, 0, 9_999_999),
    quizScoreCount: clamp(src.quizScoreCount, 0, 999_999),
    totalQuizQuestionsCompleted: clamp(
      src.totalQuizQuestionsCompleted,
      0,
      1_000_000
    ),
    totalFlashcardsCount: clamp(src.totalFlashcardsCount, 0, 1_000_000),
    __lastStudyDayISO:
      typeof src.__lastStudyDayISO === "string" ? src.__lastStudyDayISO : null,
  };
}

// Derive the public view model (percentages calculated on read)
function deriveView(internal) {
  const i = normalizeInternal(internal);

  // Average quiz score (%)
  const avgQuizScorePct =
    i.quizScoreCount > 0 ? clamp(i.quizScoreSum / i.quizScoreCount, 0, 100) : 0;

  // Completions mapped to % with a denominator of 1000
  const quizMasteryPct = clamp(
    (i.totalQuizQuestionsCompleted / 1000) * 100,
    0,
    100
  );
  const flashcardPracticePct = clamp(
    (i.totalFlashcardsCount / 1000) * 100,
    0,
    100
  );

  return {
    version: i.version,
    lastUpdatedTs: i.lastUpdatedTs,
    quizzesThisWeek: i.quizzesThisWeek,
    avgQuizScorePct, // computed (%)
    totalStudyTimeMin: i.totalStudyTimeMin,
    dayStreak: i.dayStreak,
    quizMasteryPct, // computed from questions completed
    flashcardPracticePct, // computed from flashcards count
  };
}

// ============================
// Public API
// ============================

// Read: always returns a valid view model
export function loadDashboard() {
  const raw = readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS);
  return deriveView(raw);
}

// Save: merge a partial internal patch, persist, and return the derived view
// Allowed fields in patch:
// quizzesThisWeek, totalStudyTimeMin, dayStreak,
// quizScoreSum, quizScoreCount,
// totalQuizQuestionsCompleted, totalFlashcardsCount,
// __lastStudyDayISO (normally managed by markStudiedToday)
export function saveDashboard(patch = {}) {
  const current = normalizeInternal(readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS));
  const merged = normalizeInternal({
    ...current,
    ...patch,
    lastUpdatedTs: Date.now(),
  });
  writeJSON(DASHBOARD_KEY, merged);
  return deriveView(merged);
}

// Record one quiz result (increments bookkeeping and recomputes percentages)
export function recordQuizResult({
  scorePct = 0,
  questionsCompleted = 0,
} = {}) {
  const cur = normalizeInternal(readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS));
  const sum = clamp(cur.quizScoreSum + clamp(scorePct, 0, 100), 0, 9_999_999);
  const cnt = clamp(cur.quizScoreCount + 1, 0, 999_999);
  const doneQ = clamp(
    cur.totalQuizQuestionsCompleted + toInt(questionsCompleted),
    0,
    1_000_000
  );
  const updated = normalizeInternal({
    ...cur,
    quizScoreSum: sum,
    quizScoreCount: cnt,
    totalQuizQuestionsCompleted: doneQ,
    quizzesThisWeek: clamp(cur.quizzesThisWeek + 1, 0, 9999),
    lastUpdatedTs: Date.now(),
  });
  writeJSON(DASHBOARD_KEY, updated);
  return deriveView(updated);
}

// Increase total flashcards count (e.g., generated or added)
export function addFlashcards(count = 0) {
  const cur = normalizeInternal(readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS));
  const total = clamp(cur.totalFlashcardsCount + toInt(count), 0, 1_000_000);
  const updated = normalizeInternal({
    ...cur,
    totalFlashcardsCount: total,
    lastUpdatedTs: Date.now(),
  });
  writeJSON(DASHBOARD_KEY, updated);
  return deriveView(updated);
}

// Increase total study time in minutes
export function addStudyMinutes(min = 0) {
  const cur = normalizeInternal(readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS));
  const total = clamp(cur.totalStudyTimeMin + toInt(min), 0, 999_999);
  const updated = normalizeInternal({
    ...cur,
    totalStudyTimeMin: total,
    lastUpdatedTs: Date.now(),
  });
  writeJSON(DASHBOARD_KEY, updated);
  return deriveView(updated);
}

// Mark that the user studied today; maintains the day streak
export function markStudiedToday() {
  const cur = normalizeInternal(readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();
  let streak = cur.dayStreak;

  if (cur.__lastStudyDayISO) {
    const last = new Date(cur.__lastStudyDayISO);
    last.setHours(0, 0, 0, 0);
    const diffDays = Math.round((today - last) / 86400000);
    if (diffDays === 1) streak = clamp(streak + 1, 0, 9999);
    else if (diffDays > 1) streak = 1;
  } else {
    streak = Math.max(1, streak || 0);
  }

  const updated = normalizeInternal({
    ...cur,
    dayStreak: streak,
    __lastStudyDayISO: todayISO,
    lastUpdatedTs: Date.now(),
  });
  writeJSON(DASHBOARD_KEY, updated);
  return deriveView(updated);
}

// Formatting helpers
export function minutesToHHMM(min) {
  const h = Math.floor(min / 60);
  const m = Math.floor(min % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
export function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Updated just now";
  if (m < 60) return `Updated ${m}m ago`;
  const h = Math.floor(m / 60);
  return `Updated ${h}h ago`;
}
// Increment quizzesThisWeek without touching score bookkeeping
export function incrementQuizzes(n = 1) {
  const cur = normalizeInternal(readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS));
  const updated = normalizeInternal({
    ...cur,
    quizzesThisWeek: clamp(cur.quizzesThisWeek + toInt(n), 0, 9999),
    lastUpdatedTs: Date.now(),
  });
  writeJSON(DASHBOARD_KEY, updated);
  return deriveView(updated);
}
