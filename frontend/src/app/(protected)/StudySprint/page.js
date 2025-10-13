"use client";
import Lottie from "lottie-react";
import { useEffect, useMemo, useRef, useState, memo } from "react";
import {
  Target,
  NotepadText,
  Edit3,
  Trash2,
  Plus,
  Timer,
  Play,
  ArrowRight,
  Loader2,
  ArrowLeft,
  Monitor,
  Minimize2,
} from "lucide-react";
import { DropzoneSection } from "@/components/ui/file-upload/Dropzone";
import Seedling from "@/components/mascot/SprintMascot";
import PDFPaneIframe from "@/components/features/pdf-reader/PDFPanelClient";
import NudgeAgent from "@/lib/Nudge/nudgeAgent";
import AiBuddyModeModal from "@/components/features/ai-buddy/ModeSelector";
import MinimalModeView from "@/components/features/study-sprint/MinimalMode";
import Script from "next/script";

const API_URL = "/api/score";
const classNames = (...c) => c.filter(Boolean).join(" ");
const clamp2 = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
};

function formatMinutes(m) {
  const n = Number(m || 0);
  if (!Number.isFinite(n) || n <= 0) return "—";
  if (n < 60) return `${n}m`;
  const h = Math.floor(n / 60);
  const r = n % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}
function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function categoryStyle(cat) {
  switch (cat) {
    case "research":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "writing":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "analysis":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "implementation":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "review":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "admin":
      return "bg-gray-50 text-gray-700 border-gray-200";
    default:
      return "bg-slate-50 text-slate-600 border-slate-200";
  }
}
function playChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 880;
    o.connect(g);
    g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    o.start();
    o.stop(ctx.currentTime + 0.62);
  } catch {}
}

/** --------- Defaults & Options ---------- */
const defaultSteps = [
  {
    id: "1",
    title: "Add your own task",
    description: "Add details here",
    isCompleted: false,
  },
];

const timerOptions = [
  { value: 5, label: "5 min", description: "Quick focus session" },
  { value: 10, label: "10 min", description: "Standard sprint" },
  { value: 15, label: "15 min", description: "Deep focus" },
];

// Convert API plan JSON → UI steps for this page
function normalizePlanToSteps(plan) {
  if (!plan || !Array.isArray(plan.tasks)) return [];
  return plan.tasks.map((t, i) => ({
    id: t.id || String(i + 1),
    title: t.title || `Task ${i + 1}`,
    description:
      (t.rationale && String(t.rationale)) ||
      (Array.isArray(t.acceptance_criteria) && t.acceptance_criteria[0]) ||
      "",
    isCompleted: false,
    _meta: {
      estimated_minutes: t.estimated_minutes ?? 0,
      confidence: t.confidence ?? 0.7,
      dependencies: Array.isArray(t.dependencies) ? t.dependencies : [],
      acceptance_criteria: Array.isArray(t.acceptance_criteria)
        ? t.acceptance_criteria
        : [],
      category: t.category ?? null,
    },
  }));
}

/** ================== PAGE ================== */
export default function TaskBreakdownPage({ onNavigateToStudy }) {
  /** Wizard control */
  const [currentStep, setCurrentStep] = useState(1); // 1 Upload, 2 Time, 3 Tasks
  const [mode, setMode] = useState("setup"); // "setup" | "run"

  /** Plan & steps */
  const [steps, setSteps] = useState(defaultSteps);
  const [planMeta, setPlanMeta] = useState(null);
  const [expandedId, setExpandedId] = useState(null); // run: which task card is open
  const [openDetails, setOpenDetails] = useState({}); // setup mode per-card toggle

  /** Upload */
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /** Time selection */
  const [selectedTimer, setSelectedTimer] = useState(10);

  /** Sprint state */
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [durationMin, setDurationMin] = useState(10);
  const [remainingSec, setRemainingSec] = useState(600);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const targetRef = useRef(null);
  const intervalRef = useRef(null);

  /** Rewards */
  const [streakCount, setStreakCount] = useState(3);
  const [badgeProgress, setBadgeProgress] = useState({ current: 0, goal: 5 });
  const [confirmTaskId, setConfirmTaskId] = useState(null);

  /** Others */
  const [pdfUrl, setPdfUrl] = useState(null);
  const [open, setOpen] = useState(false);
  const [aiMode, setAiMode] = useState("ENCOURAGING");
  const [focusMode, setFocusMode] = useState("normal"); // 'normal' | 'minimal'

  // --- Anonymous user hash (localStorage) + SHA-256 ---
  const userHashRef = useRef(null);

  async function getOrCreateAnonId() {
    const KEY = "anon_id_v1";
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  }
  async function sha256Hex(input) {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(input)
    );
    return [...new Uint8Array(buf)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  async function getUserHash() {
    const anon = await getOrCreateAnonId();
    return sha256Hex("prod-v1" + anon);
  }

  // === Start flow: choose AI mode → run, and start immediately
  const handleConfirm = (chosenMode) => {
    setAiMode(chosenMode);
    setOpen(false);
    setMode("run");
    setExpandedId(steps[firstIncompleteIndex]?.id || null);
    startSprint(firstIncompleteIndex, selectedTimer);
    setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50);
  };

  // keep duration synced with picker when idle
  useEffect(() => {
    if (!isActive) {
      setDurationMin(selectedTimer);
      setRemainingSec(selectedTimer * 60);
    }
  }, [selectedTimer, isActive]);

  // countdown loop
  useEffect(() => {
    if (!isActive || isPaused) return;
    if (!targetRef.current) return;

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const remainMs = Math.max(0, targetRef.current - now);
      const sec = Math.ceil(remainMs / 1000);
      setRemainingSec(sec);

      if (remainMs <= 0) {
        clearInterval(intervalRef.current);
        setIsActive(false);
        setIsPaused(false);
        setFinished(true);
        playChime();

        // Finish current task
        setSteps((prev) =>
          prev.map((s, i) =>
            i === currentIndex ? { ...s, isCompleted: true } : s
          )
        );

        // Rewards when the timer naturally finishes
        setStreakCount((c) => c + 1);
        setBadgeProgress((p) => ({
          ...p,
          current: Math.min(p.goal, p.current + 1),
        }));
        window.nudges?.recordTaskCompleted?.();
      }
    }, 250);

    return () => clearInterval(intervalRef.current);
  }, [isActive, isPaused, currentIndex]);

  const firstIncompleteIndex = useMemo(() => {
    const idx = steps.findIndex((s) => !s.isCompleted);
    return idx === -1 ? 0 : idx;
  }, [steps]);

  /** ------------ API bridge after S3 upload ------------- */
  const handleUploaded = async ({ key }) => {
    setLoading(true);
    setError("");
    try {
      let res = await fetch("/api/uploads/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ s3Key: key }),
      });
      if (!res.ok) {
        res = await fetch("/api/decompose", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ s3Key: key }),
        });
      }
      if (!res.ok) throw new Error(await res.text());

      const plan = await res.json();
      setPlanMeta(plan);
      const normalized = normalizePlanToSteps(plan);
      setSteps(normalized.length ? normalized : defaultSteps);

      try {
        const base = (process.env.NEXT_PUBLIC_S3_PUBLIC_BASE || "").replace(
          /\/$/,
          ""
        );
        setPdfUrl(`${base}/${key}`);
      } catch {}

      setCurrentStep(2);
    } catch (e) {
      setError(e?.message || "Failed to create task breakdown from the file.");
    } finally {
      setLoading(false);
    }
  };

  /** ------------ Step utilities ------------- */
  const toggleDetails = (id) =>
    setOpenDetails((prev) => ({ ...prev, [id]: !prev[id] }));
  const handleEditStep = (stepId, newTitle, newDescription) => {
    setSteps((prev) =>
      prev.map((s) =>
        s.id === stepId
          ? { ...s, title: newTitle, description: newDescription }
          : s
      )
    );
  };
  const handleDeleteStep = (stepId) =>
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  const handleAddStep = () =>
    setSteps((prev) => [
      {
        id: Date.now().toString(),
        title: "New Step",
        description: "Describe what needs to be done",
        isCompleted: false,
      },
      ...prev,
    ]);

  /** ------------ Sprint controls ------------- */
  const startSprint = (
    index = firstIncompleteIndex,
    minutes = selectedTimer
  ) => {
    const safeIndex = Math.max(0, Math.min(steps.length - 1, index));
    setCurrentIndex(safeIndex);
    setDurationMin(minutes);
    const secs = Math.max(1, Math.floor(minutes * 60));
    setRemainingSec(secs);
    targetRef.current = Date.now() + secs * 1000;
    setFinished(false);
    setIsPaused(false);
    setIsActive(true);
    setExpandedId(steps[safeIndex]?.id || null);
    if (typeof onNavigateToStudy === "function")
      onNavigateToStudy(steps, minutes);
    window.nudges?.setActiveTask?.(steps[safeIndex]?.id || "focus-task");
  };

  // Pause / Resume only
  const pauseSprint = () => {
    if (isActive && !isPaused) {
      setIsPaused(true);
      clearInterval(intervalRef.current);
    }
  };
  const resumeSprint = () => {
    if (isActive && isPaused) {
      targetRef.current = Date.now() + remainingSec * 1000;
      setIsPaused(false);
    }
  };

  const progressPct = useMemo(() => {
    const total = Math.max(1, durationMin * 60);
    const done = Math.max(0, total - remainingSec);
    return Math.min(100, Math.round((done / total) * 100));
  }, [durationMin, remainingSec]);

  // keyboard: Space to pause/resume
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (isActive) isPaused ? resumeSprint() : pauseSprint();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isActive, isPaused, remainingSec]);

  /** ---------------- Small UI bits ---------------- */
  const Stepper = () => (
    <div className="max-w-5xl mx-auto mt-6 mb-8 px-4">
      <ol className="flex items-center justify-between">
        {[
          { id: 1, label: "Upload File" },
          { id: 2, label: "Choose Time" },
          { id: 3, label: "Prepare Tasks" },
        ].map((s, i) => {
          const active = currentStep === s.id;
          const done = currentStep > s.id || (s.id === 1 && !!planMeta);
          return (
            <li key={s.id} className="flex-1 flex items-center">
              <div className="flex items-center space-x-3">
                <span
                  className={classNames(
                    "flex items-center justify-center w-10 h-10 rounded-full border text-lg",
                    done
                      ? "bg-green-50 text-green-700 border-green-300"
                      : active
                      ? "bg-orange-50 text-orange-700 border-orange-300"
                      : "bg-gray-50 text-gray-500 border-gray-300"
                  )}
                >
                  {done ? "✓" : s.id}
                </span>
                <span
                  className={classNames(
                    "text-sm font-medium",
                    active ? "text-gray-900" : "text-gray-500"
                  )}
                >
                  {s.label}
                </span>
              </div>
              {i < 2 && <div className="flex-1 h-px mx-4 bg-gray-200" />}
            </li>
          );
        })}
      </ol>
    </div>
  );

  function handleMinimalComplete() {
    const t = steps[currentIndex];
    if (!t) return;

    // mark done
    setSteps((prev) =>
      prev.map((s, i) => (i === currentIndex ? { ...s, isCompleted: true } : s))
    );

    // go to the next incompleete task
    const nextIdx = steps.findIndex(
      (s, i) => i > currentIndex && !s.isCompleted
    );
    if (nextIdx !== -1) setCurrentIndex(nextIdx);
  }

  const ConfirmCompleteModal = ({ open, taskTitle, onCancel, onConfirm }) => {
    // Inline helper to load & loop a smooth segment of a Lottie animation from /public
    const CatLottie = memo(function CatLottie({
      src = "/animations/LoaderCat.json",
      start = 2,
      end = 28,
    }) {
      const [data, setData] = useState(null);

      // Stable references to avoid re-initialization in Lottie
      const segment = useMemo(() => [start, end], [start, end]);
      const rendererSettings = useMemo(
        () => ({
          preserveAspectRatio: "xMidYMid meet",
          progressiveLoad: false,
          hideOnTransparent: true,
        }),
        []
      );
      const style = useMemo(
        () => ({
          width: "7rem",
          height: "7rem",
          willChange: "transform, opacity",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
          contain: "paint", // additionally reduce repaint spillover
        }),
        []
      );

      useEffect(() => {
        let alive = true;
        fetch(src)
          .then((r) => r.json())
          .then((d) => alive && setData(d))
          .catch(() => setData(null));
        return () => {
          alive = false;
        };
      }, [src]);

      if (!data) {
        return (
          <div
            className="w-40 h-40 rounded-xl bg-orange-50 border border-orange-100"
            style={{ contain: "paint" }}
          />
        );
      }

      return (
        <Lottie
          animationData={data}
          loop
          initialSegment={[start, end]}
          speed={0.5}
        />
      );
    });

    if (!open) return null;

    return (
      <div
        className="fixed inset-0 flex items-center justify-center"
        role="dialog"
        aria-modal="true"
      >
        <div
          className="absolute inset-0 bg-black/40"
          onClick={onCancel}
          aria-hidden="true"
        />
        <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-md p-6 overflow-hidden pointer-events-auto">
          {/* accessible title */}
          <h3 id="complete-title" className="sr-only">
            Mark as complete
          </h3>

          {/* mascot + message */}
          <div className="flex items-center gap-4 mb-5">
            <div className="w-40 h-40">
              <CatLottie src="/animations/LoaderCat.json" start={2} end={28} />
            </div>
            <div>
              {taskTitle && (
                <div className="text-xs text-gray-500 mt-1">{taskTitle}</div>
              )}
              <div className="rounded-2xl px-4 py-2 mt-4 bg-amber-50 border border-amber-200 text-amber-900 text-sm font-semibold shadow-sm">
                Great job! You did it!
              </div>
            </div>
          </div>

          {/* actions */}
          <div className="mt-2 flex justify-end gap-3">
            {typeof onCancel === "function" && (
              <button
                onClick={onCancel}
                className="px-3 py-2 rounded-lg border border-gray-200 text-gray-700 bg-white"
              >
                Cancel
              </button>
            )}
            <button
              onClick={onConfirm}
              className="px-4 py-2 rounded-lg text-white"
              style={{ backgroundColor: "var(--orange-500)" }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    );
  };

  //engagement collector
  const metricsTimerRef = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    // ensure script is ready window.EngagementLite
    function startIfReady() {
      if (startedRef.current) return;
      if (!window || !window.EngagementLite) {
        console.log("Not ready");
        return;
      }

      (async () => {
        userHashRef.current = await getUserHash();
      })();

      window.EngagementLite.start();
      startedRef.current = true;

      function buildPayload() {
        const f = window.EngagementLite.getFeatures();
        return {
          user_id_hash: userHashRef.current || "unknown",
          timestamp: Date.now(),
          features: {
            inactivity_ms: Math.round(f.inactivity_ms),
            key_iei_std: f.key_iei_std,
            mouse_jitter: f.mouse_jitter,
            scroll_direction_flips: Math.round(f.scroll_direction_flips),
            scroll_var: f.scroll_var,
            tab_switches: Math.round(f.tab_switches),
          },
        };
      }

      async function postOnce() {
        const payload = buildPayload();

        console.groupCollapsed(
          `[metrics -> POST] ${new Date().toLocaleTimeString()}`
        );
        console.table(payload.features);
        console.log(
          "user_id_hash:",
          payload.user_id_hash,
          "timestamp:",
          payload.timestamp
        );
        console.groupEnd();

        console.log("[metrics] POST", API_URL, payload);
        try {
          const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          const text = await res.text();
          console.log("[metrics][response]", res.status, text);

          // parse and check score
          try {
            const data = JSON.parse(text);
            if (typeof data?.policy_score === "number") {
              maybePromptFocus(data.policy_score);
            }
          } catch {
            // response wasn't JSON; ignore
          }
        } catch (e) {
          console.warn("[metrics] network error", e);
        }
      }

      postOnce();
      metricsTimerRef.current = setInterval(postOnce, 30_000);

      const finalFlush = () => {
        try {
          const payload = buildPayload();
          const blob = new Blob([JSON.stringify(payload)], {
            type: "application/json",
          });
          navigator.sendBeacon(API_URL, blob);
        } catch {}
      };
      window.addEventListener("pagehide", finalFlush, { once: true });
      window.addEventListener("beforeunload", finalFlush, { once: true });
    }

    startIfReady();
    window.__onEngagementLiteReady = startIfReady;

    return () => {
      if (metricsTimerRef.current) clearInterval(metricsTimerRef.current);
      metricsTimerRef.current = null;
      if (startedRef.current && window.EngagementLite) {
        window.EngagementLite.stop();
      }
      startedRef.current = false;
      delete window.__onEngagementLiteReady;
    };
  }, []);
  /** ---------------- Focus pop-up ---------------- */
  const POLICY_THRESHOLD = 0.6;
  const PROMPT_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes

  const lastPromptAtRef = useRef(0);
  const hasPromptedThisSessionRef = useRef(false);

  function maybePromptFocus(policyScore) {
    const now = Date.now();
    if (hasPromptedThisSessionRef.current) return;
    // only once per session
    if (now - lastPromptAtRef.current < PROMPT_COOLDOWN_MS) return; // cooldown
    if (policyScore <= POLICY_THRESHOLD) return;

    lastPromptAtRef.current = now;

    const msg =
      "Looks like you’re getting distracted. Go to Focus Mode to stay on task?";
    const go = window.confirm(msg); // simple built-in dialog

    if (go) {
      hasPromptedThisSessionRef.current = true;
      setFocusMode("minimal");
    }
  }
  /** ---------------- Render: SETUP vs RUN ---------------- */
  if (mode === "run") {
    const total = Math.max(1, durationMin * 60);
    const done = Math.max(0, total - remainingSec);
    const donePct = Math.min(100, Math.round((done / total) * 100));
    const onBack = () => setFocusMode("normal");

    // Toggle component
    const ModeSwitcher = () => (
      <div className="flex items-center space-x-4">
        <span className="text-xs text-gray-400 font-medium">
          Press M to toggle
        </span>
        <div className="flex items-center bg-gray-50 rounded-full p-1 focus-mode-switcher">
          <button
            onClick={() => setFocusMode?.("normal")}
            className={classNames(
              "flex items-center px-4 py-2 rounded-full text-sm font-medium focus-mode-button transition-all duration-300",
              focusMode === "normal"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Monitor className="h-3.5 w-3.5 mr-2" />
            Normal Focus
          </button>
          <button
            onClick={() => setFocusMode?.("minimal")}
            className={classNames(
              "flex items-center px-4 py-2 rounded-full text-sm font-medium focus-mode-button transition-all duration-300",
              focusMode === "minimal"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Minimize2 className="h-3.5 w-3.5 mr-2" />
            Minimal Focus
          </button>
        </div>
      </div>
    );

    // Minimal mode UI
    // --- Minimal mode UI ---
    if (focusMode === "minimal") {
      return (
        <MinimalModeView
          onBack={onBack}
          setFocusMode={setFocusMode}
          focusMode={focusMode}
          elapsedProgress={donePct}
          currentTaskTitle={steps[currentIndex]?.title || "Untitled task"}
          onCompleteTask={handleMinimalComplete}
          pdfUrl={pdfUrl}
        />
      );
    }

    return (
      <>
        <Script
          src="/engagement/engagement.js"
          strategy="afterInteractive"
          onLoad={() => window.__onEngagementLiteReady?.()}
        />
        <div className="min-h-screen bg-gray-50">
          {/* Top bar with timer & back */}
          <div className="top-0 z-20 backdrop-blur">
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
              <button
                className="text-gray-600 pt-4"
                onClick={() => {
                  // Leaving run mode; keep timer state as-is, or pause for safety
                  setMode("setup");
                  setIsPaused(true);
                }}
              >
                ← Back to Setup
              </button>
              <ModeSwitcher />
            </div>
          </div>

          <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6 p-4 md:p-6">
            {/* Left: Task list */}
            <aside className="col-span-12 md:col-span-3">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Study Tasks
              </h2>
              <div className="space-y-3">
                {steps.map((t, i) => {
                  const active = expandedId === t.id;
                  return (
                    <div
                      key={t.id}
                      className={classNames(
                        "border rounded-2xl bg-white",
                        active ? "border-gray-200 shadow-sm" : "border-gray-200"
                      )}
                    >
                      <button
                        onClick={() =>
                          setExpandedId((prev) => (prev === t.id ? null : t.id))
                        }
                        className="w-full text-left p-4 flex items-center gap-3"
                      >
                        <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-700">
                          {i + 1}
                        </div>
                        <div className="flex-1 font-medium text-gray-800 truncate">
                          {t.title}
                        </div>
                        <span className="text-gray-400">
                          {active ? "▾" : "▸"}
                        </span>
                      </button>
                      {active && (
                        <div className="px-4 pb-4 text-sm text-gray-700">
                          {t.description && (
                            <p className="mb-3 leading-relaxed">
                              {t.description}
                            </p>
                          )}
                          {Array.isArray(t._meta?.acceptance_criteria) &&
                            t._meta.acceptance_criteria.length > 0 && (
                              <>
                                <div className="text-xs font-semibold text-gray-600 mb-1">
                                  Success Criteria:
                                </div>
                                <ul className="list-disc pl-5 space-y-1">
                                  {t._meta.acceptance_criteria.map((a, idx) => (
                                    <li key={idx}>{a}</li>
                                  ))}
                                </ul>
                              </>
                            )}
                          <div className="mt-3 flex items-center gap-2">
                            {t.isCompleted ? (
                              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                                ✓ Done
                              </span>
                            ) : (
                              <button
                                onClick={() => setConfirmTaskId(t.id)}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-gray-700"
                              >
                                Mark Done
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Center: Document/Focus area */}
            <main className="col-span-12 md:col-span-7">
              <PDFPaneIframe url={pdfUrl} />
            </main>

            {/* Right: Vertical draining timer */}
            <aside className="col-span-12 md:col-span-2 z-50">
              <div className="w-full text-sm text-gray-500 mb-2 text-center">
                Time Remaining
              </div>

              <div
                className="text-2xl font-semibold tabular-nums mb-4 text-center"
                aria-live="polite"
                aria-atomic="true"
              >
                {formatClock(remainingSec)}
              </div>

              <div
                className={`relative h-[360px] w-16 rounded-2xl border border-gray-200 bg-gray-100 mx-auto overflow-hidden ${
                  open ? "pointer-events-auto" : "pointer-events-none"
                }`}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={donePct}
                aria-label="Session progress"
              >
                <div className="h-[360px] w-16 rounded-2xl border border-gray-200 bg-gray-100 mx-auto overflow-hidden flex flex-col">
                  <div
                    style={{ height: `${donePct}%` }}
                    className="bg-gray-300/70 transition-[height] duration-300 will-change-[height]"
                  />
                  <div
                    style={{ height: `${100 - donePct}%` }}
                    className="bg-blue-500 transition-[height] duration-300 will-change-[height]"
                  />
                </div>

                {/* Badge progress */}
                <div className="mt-4">
                  <div className="text-sm text-gray-600 mb-1">
                    Badge Progress
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-2 bg-amber-500 transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (badgeProgress.current /
                              Math.max(1, badgeProgress.goal)) *
                              100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {badgeProgress.current}/{badgeProgress.goal} tasks
                  </div>
                </div>
              </div>

              {/* Nudge agent */}
              <div className="fixed bottom-2 right-6 pointer-events-none">
                <div className="pointer-events-auto">
                  <NudgeAgent
                    initialMode={aiMode}
                    initialBodyDoubling={true}
                    showControls={false}
                    position="left"
                  />
                </div>
              </div>

              {/* controls: ONLY Pause / Resume */}
              <div className="mt-6 flex flex-col items-center gap-3">
                {isActive ? (
                  !isPaused ? (
                    <button
                      onClick={pauseSprint}
                      className="px-3 py-2 rounded-lg border text-gray-700 w-full"
                    >
                      Pause
                    </button>
                  ) : (
                    <button
                      onClick={resumeSprint}
                      className="px-3 py-2 rounded-lg border text-gray-700 w-full"
                    >
                      Resume
                    </button>
                  )
                ) : (
                  finished && (
                    <button
                      onClick={() =>
                        startSprint(firstIncompleteIndex, selectedTimer)
                      }
                      className="px-3 py-2 rounded-lg border text-white w-full"
                      style={{ backgroundColor: "var(--orange-500)" }}
                    >
                      Start Again
                    </button>
                  )
                )}
              </div>

              {/* info section */}
              <div className="mt-8 text-sm text-gray-500 space-y-1">
                <div className="flex justify-between">
                  <span>Session Progress</span>
                  <span>{donePct}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Tasks Completed</span>
                  <span>{steps.filter((s) => s.isCompleted).length}</span>
                </div>
              </div>
            </aside>
          </div>

          <ConfirmCompleteModal
            open={!!confirmTaskId}
            taskTitle={steps.find((s) => s.id === confirmTaskId)?.title}
            onCancel={() => setConfirmTaskId(null)}
            onConfirm={() => {
              const id = confirmTaskId;
              setConfirmTaskId(null);
              if (!id) return;
              // optimistic mark-complete + rewards
              setSteps((prev) =>
                prev.map((s) => (s.id === id ? { ...s, isCompleted: true } : s))
              );
              setStreakCount((c) => c + 1);
              setBadgeProgress((p) => ({
                ...p,
                current: Math.min(p.goal, p.current + 1),
              }));
              window.nudges?.recordTaskCompleted?.();
            }}
          />
        </div>
      </>
    );
  }

  // --------- SETUP MODE (wizard) ---------
  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {/* Header */}
      <div className="relative pt-4 px-4 bg-white border-b">
        <div className="relative max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mx-4 mb-4">
            {/* <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white shadow border border-gray-100"> */}
            <NotepadText
              className="h-10 w-10 "
              style={{ color: "var(--orange-400)" }}
            />
            {/* </div> */}
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                Study Sprint Setup
              </h1>
              <p className="text-gray-600">
                Configure your focused study session
              </p>
            </div>
          </div>
          <Stepper />
        </div>
      </div>

      {/* Steps container */}
      <div className="max-w-5xl mx-auto p-4 md:p-8">
        {/* STEP 1 — Upload File */}
        {currentStep === 1 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 md:p-12">
            <div className="flex justify-center">
              <div className="w-full max-w-3xl mx-auto">
                <DropzoneSection onUploaded={handleUploaded} />
              </div>
            </div>

            <div className="mt-3 text-sm">
              {loading && (
                <div className="flex items-center text-gray-600">
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Processing your file…
                </div>
              )}
              {!loading && error && (
                <span className="text-red-600">Error: {error}</span>
              )}
              {!loading && !error && planMeta && (
                <span className="text-green-700">Task plan generated ✓</span>
              )}
            </div>

            <div className="mt-8 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white hover:shadow"
                style={{ backgroundColor: "var(--orange-500)" }}
                title="Next"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 — Choose Time */}
        {currentStep === 2 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 md:p-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-2">
                Select Sprint Duration
              </h2>
              <p className="text-gray-600">
                Choose how long you want to focus. You can always adjust this
                later.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {timerOptions.map((o) => (
                <button
                  key={o.value}
                  onClick={() => !isActive && setSelectedTimer(o.value)}
                  disabled={isActive}
                  className={classNames(
                    "p-6 rounded-xl border-2 transition-all duration-200",
                    selectedTimer === o.value
                      ? "border-orange-500 bg-orange-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
                    isActive && "opacity-60 cursor-not-allowed"
                  )}
                >
                  <div className="flex items-center justify-center mb-4">
                    <div
                      className={classNames(
                        "w-12 h-12 rounded-xl flex items-center justify-center",
                        selectedTimer === o.value
                          ? "bg-orange-100"
                          : "bg-gray-100"
                      )}
                    >
                      <Timer
                        className={classNames(
                          "h-6 w-6",
                          selectedTimer === o.value
                            ? "text-orange-600"
                            : "text-gray-600"
                        )}
                      />
                    </div>
                  </div>
                  <div className="text-center">
                    <div
                      className={classNames(
                        "text-xl font-semibold mb-1",
                        selectedTimer === o.value
                          ? "text-orange-900"
                          : "text-gray-900"
                      )}
                    >
                      {o.label}
                    </div>
                    <div
                      className={classNames(
                        "text-sm",
                        selectedTimer === o.value
                          ? "text-orange-600"
                          : "text-gray-500"
                      )}
                    >
                      {o.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                className="text-gray-600"
                onClick={() => setCurrentStep(1)}
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white hover:shadow"
                style={{ backgroundColor: "var(--orange-500)" }}
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 — Prepare Tasks */}
        {currentStep === 3 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 md:p-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Prepare Your Tasks
                </h2>
                <p className="text-gray-600">
                  Configure your study tasks with detailed information to
                  maximize your focus session.
                </p>
              </div>
              <button
                onClick={handleAddStep}
                className="flex items-center gap-2 border-2 border-dashed border-gray-200 rounded-xl px-5 py-3 ml-2 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 text-gray-500 hover:text-orange-600"
              >
                <Plus className="h-5 w-5" />
                <span className="hidden md:inline">Add New Step</span>
              </button>
            </div>

            {/* Tasks grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              {steps.map((step, index) => {
                const est = step._meta?.estimated_minutes ?? 0;
                const cat = step._meta?.category ?? null;
                const depCount = Array.isArray(step._meta?.dependencies)
                  ? step._meta.dependencies.length
                  : 0;
                const conf = Math.max(
                  0,
                  Math.min(1, Number(step._meta?.confidence ?? 0.7))
                );
                const isOpen = !!openDetails[step.id];

                return (
                  <div
                    key={step.id}
                    className="bg-white rounded-xl p-5 border shadow-[0_1px_0_0_rgba(0,0,0,0.04)] transition-all duration-200 border-gray-100 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                          <span className="text-sm font-semibold text-orange-700">
                            {index + 1}
                          </span>
                        </div>
                        <h3 className="font-semibold text-gray-900 leading-6">
                          {step.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs border rounded-full px-2 py-1 bg-gray-50 text-gray-700 border-gray-200">
                          <Timer className="h-3 w-3" />
                          {formatMinutes(est)}
                        </span>
                        <button
                          onClick={() => setConfirmTaskId(step.id)}
                          className={classNames(
                            "text-xs px-2 py-1 rounded-full border transition-colors",
                            step.isCompleted
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                          )}
                        >
                          {step.isCompleted ? "Done" : "Mark done"}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center flex-wrap gap-2">
                      <span
                        className={classNames(
                          "inline-flex items-center text-[11px] font-medium border rounded-full px-2 py-0.5",
                          categoryStyle(cat)
                        )}
                      >
                        {cat || "uncategorized"}
                      </span>
                      {depCount > 0 && (
                        <span className="inline-flex items-center text-[11px] font-medium border rounded-full px-2 py-0.5 bg-slate-50 text-slate-700 border-slate-200">
                          {depCount} dep{depCount > 1 ? "s" : ""}
                        </span>
                      )}
                      <div className="ml-auto w-28">
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-1.5 bg-emerald-500"
                            style={{ width: `${Math.round(conf * 100)}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-gray-500 mt-1">
                          confidence {Math.round(conf * 100)}%
                        </div>
                      </div>
                    </div>

                    <p
                      className="mt-3 text-sm text-gray-600 leading-relaxed"
                      style={clamp2}
                    >
                      {step.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleEditStep(
                              step.id,
                              step.title,
                              step.description
                            )
                          }
                          className="text-xs px-2 py-1 rounded-lg border border-gray-200 text-gray-600 hover:text-orange-600 hover:border-orange-200"
                        >
                          <span className="inline-flex items-center gap-1">
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </span>
                        </button>
                        <button
                          onClick={() => handleDeleteStep(step.id)}
                          className="text-xs px-2 py-1 rounded-lg border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200"
                        >
                          <span className="inline-flex items-center gap-1">
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </span>
                        </button>
                      </div>
                      <button
                        onClick={() => setOpenDetails(step.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                      >
                        {isOpen ? "Hide details" : "Details"}
                      </button>
                    </div>

                    <div className="mt-4 space-y-3">
                      <input
                        type="text"
                        defaultValue={step.title}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        onBlur={(e) =>
                          handleEditStep(
                            step.id,
                            e.target.value,
                            step.description
                          )
                        }
                      />
                      <textarea
                        defaultValue={step.description}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                        rows={2}
                        onBlur={(e) =>
                          handleEditStep(step.id, step.title, e.target.value)
                        }
                      />
                    </div>

                    {isOpen && (
                      <div className="mt-4 rounded-lg border border-gray-100 bg-gray-50 p-4">
                        {Array.isArray(step._meta?.acceptance_criteria) &&
                          step._meta.acceptance_criteria.length > 0 && (
                            <>
                              <div className="text-xs font-semibold text-gray-700 mb-2">
                                Acceptance criteria
                              </div>
                              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                                {step._meta.acceptance_criteria.map((a, i) => (
                                  <li key={i}>{a}</li>
                                ))}
                              </ul>
                            </>
                          )}
                        {Array.isArray(step._meta?.dependencies) &&
                          step._meta.dependencies.length > 0 && (
                            <div className="mt-3">
                              <div className="text-xs font-semibold text-gray-700 mb-1">
                                Depends on
                              </div>
                              <div className="text-sm text-gray-700">
                                {step._meta.dependencies.join(", ")}
                              </div>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-4 justify-between items-center">
              <button
                type="button"
                className="text-gray-600"
                onClick={() => setCurrentStep(2)}
              >
                ← Back
              </button>
              <button
                onClick={() => setOpen(true)}
                className={classNames(
                  "inline-flex items-center md:space-x-3 px-6 py-3 rounded-xl font-semibold text-white hover:shadow"
                )}
                style={{ backgroundColor: "var(--orange-500)" }}
              >
                <Play className="h-5 w-5" />
                <span className="hidden md:inline">
                  Start {selectedTimer} Minute Sprint
                </span>
              </button>

              <AiBuddyModeModal
                open={open}
                onClose={() => setOpen(false)}
                value={aiMode}
                setValue={setAiMode}
                onConfirm={handleConfirm}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
