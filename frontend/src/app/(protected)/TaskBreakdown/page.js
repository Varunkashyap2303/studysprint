"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Target,
  Edit3,
  Trash2,
  Plus,
  Link as LinkIcon,
  Timer,
  Play,
  Pause,
  Award,
  Lightbulb,
  ArrowRight,
  CheckCircle2,
  GripVertical,
  SkipForward,
  RotateCcw,
  Square,
} from "lucide-react";
import { DropzoneSection } from "@/components/ui/file-upload/Dropzone";
import Seedling from "@/components/mascot/SprintMascot";

// ----- helpers -----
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
  // tiny WebAudio beep (no files needed)
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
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

// Fallback steps until a plan is generated
const defaultSteps = [
  {
    id: "1",
    title: "Research",
    description: "Gather information and sources for your topic",
    isCompleted: false,
  },
  {
    id: "2",
    title: "Outline",
    description: "Create a structured plan with main points",
    isCompleted: false,
  },
  {
    id: "3",
    title: "Draft",
    description: "Write your first version without worrying about perfection",
    isCompleted: false,
  },
  {
    id: "4",
    title: "Review & Edit",
    description: "Polish your work and check for improvements",
    isCompleted: false,
  },
];

const timerOptions = [
  { value: 5, label: "5 min", description: "Quick focus burst" },
  { value: 10, label: "10 min", description: "Balanced session" },
  { value: 15, label: "15 min", description: "Deep focus time" },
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

export default function TaskBreakdownPage({ onNavigateToStudy }) {
  const [steps, setSteps] = useState(defaultSteps);
  const [selectedTimer, setSelectedTimer] = useState(10);
  const [editingStep, setEditingStep] = useState(null);
  const [streakCount] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [planMeta, setPlanMeta] = useState(null);
  const [openDetails, setOpenDetails] = useState({}); // stepId -> bool

  // ---- Sprint / Timer state ----
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [durationMin, setDurationMin] = useState(10);
  const [remainingSec, setRemainingSec] = useState(600);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const targetRef = useRef(null); // epoch ms when countdown ends
  const intervalRef = useRef(null);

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
        // Mark current step completed
        setSteps((prev) =>
          prev.map((s, i) =>
            i === currentIndex ? { ...s, isCompleted: true } : s
          )
        );
      }
    }, 250);
    return () => clearInterval(intervalRef.current);
  }, [isActive, isPaused, currentIndex]);

  const firstIncompleteIndex = useMemo(() => {
    const idx = steps.findIndex((s) => !s.isCompleted);
    return idx === -1 ? 0 : idx;
  }, [steps]);

  // Called by DropzoneSection after S3 upload completes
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
      setSteps(normalizePlanToSteps(plan));
    } catch (e) {
      setError(e?.message || "Failed to create task breakdown from the file.");
    } finally {
      setLoading(false);
    }
  };

  const toggleDetails = (id) =>
    setOpenDetails((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleEditStep = (stepId, newTitle, newDescription) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? { ...step, title: newTitle, description: newDescription }
          : step
      )
    );
    setEditingStep(null);
  };

  const handleDeleteStep = (stepId) =>
    setSteps((prev) => prev.filter((step) => step.id !== stepId));

  const handleAddStep = () => {
    const newStep = {
      id: Date.now().toString(),
      title: "New Step",
      description: "Describe what needs to be done",
      isCompleted: false,
    };
    setSteps((prev) => [...prev, newStep]);
  };

  const handleMergeSteps = (stepId) => {
    const stepIndex = steps.findIndex((step) => step.id === stepId);
    if (stepIndex > 0) {
      const currentStep = steps[stepIndex];
      const previousStep = steps[stepIndex - 1];
      const mergedStep = {
        ...previousStep,
        title: `${previousStep.title} + ${currentStep.title}`,
        description: `${previousStep.description} and ${currentStep.description}`,
      };
      setSteps((prev) => [
        ...prev.slice(0, stepIndex - 1),
        mergedStep,
        ...prev.slice(stepIndex + 1),
      ]);
    }
  };

  // ---- Sprint controls ----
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
    // optional external handler
    if (typeof onNavigateToStudy === "function") {
      onNavigateToStudy(steps, minutes);
    }
    // scroll to bottom bar
    setTimeout(
      () =>
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "smooth",
        }),
      50
    );
  };

  const handleStartSprint = () =>
    startSprint(firstIncompleteIndex, selectedTimer);

  const pauseSprint = () => {
    if (!isActive || isPaused) return;
    setIsPaused(true);
    // keep the current remainingSec as is; stop the interval
    clearInterval(intervalRef.current);
  };

  const resumeSprint = () => {
    if (!isActive || !isPaused) return;
    // re-calc target using remainingSec
    targetRef.current = Date.now() + remainingSec * 1000;
    setIsPaused(false);
  };

  const resetSprint = () => {
    setIsPaused(false);
    setFinished(false);
    setRemainingSec(durationMin * 60);
    if (isActive) {
      targetRef.current = Date.now() + durationMin * 1000 * 60;
    }
  };

  const stopSprint = () => {
    clearInterval(intervalRef.current);
    setIsActive(false);
    setIsPaused(false);
    setFinished(false);
    setRemainingSec(selectedTimer * 60);
  };

  const completeAndNext = () => {
    // mark current as done and jump to next incomplete
    setSteps((prev) =>
      prev.map((s, i) => (i === currentIndex ? { ...s, isCompleted: true } : s))
    );
    const next = steps.findIndex((s, i) => i > currentIndex && !s.isCompleted);
    if (next !== -1) {
      startSprint(next, durationMin);
    } else {
      stopSprint();
    }
  };

  const currentStep = steps[currentIndex] || null;
  const progressPct = useMemo(() => {
    const total = Math.max(1, durationMin * 60);
    const done = Math.max(0, total - remainingSec);
    return Math.min(100, Math.round((done / total) * 100));
  }, [durationMin, remainingSec]);

  // keyboard shortcut: space to pause/resume
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (isActive) {
          isPaused ? resumeSprint() : pauseSprint();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isActive, isPaused, remainingSec]);

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {" "}
      {/* bottom padding for sticky bar */}
      {/* Hero Section */}
      <div className="relative py-16 px-4 overflow-hidden bg-white">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-orange-50 opacity-30" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-blue-50 opacity-20" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-lg mb-8 border border-gray-100">
            <Target
              className="h-8 w-8"
              style={{ color: "var(--orange-500)" }}
            />
          </div>

          <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-6 tracking-tight">
            Break Down Your Task
          </h1>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Let&apos;s split your work into smaller steps you can manage. Each
            step brings you closer to success.
          </p>
        </div>
      </div>
      {/* Main Content */}
      <div className="relative py-16 px-4">
        <div className="relative max-w-5xl mx-auto z-10">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
            <DropzoneSection onUploaded={handleUploaded} />
            <div className="mt-3 text-sm">
              {loading && (
                <span className="text-gray-600">Processing your file…</span>
              )}
              {!loading && error && (
                <span className="text-red-600">Error: {error}</span>
              )}
              {!loading && !error && planMeta && (
                <span className="text-green-700">Task plan generated ✓</span>
              )}
            </div>
          </div>

          {/* Task Breakdown Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Your Task Steps
                </h2>
                <p className="text-gray-600">
                  {planMeta
                    ? "These steps were generated from your uploaded assignment. You can still edit them."
                    : "Customize these steps to match your assignment"}
                </p>
              </div>

              {/* Mastery Progress */}
              <div className="flex items-center space-x-3 bg-green-50 px-4 py-2 rounded-xl">
                <Award className="h-5 w-5 text-green-600" />
                <div className="text-center">
                  <div className="font-semibold text-green-800">
                    {streakCount}
                  </div>
                  <div className="text-xs text-green-600">Day Streak</div>
                </div>
              </div>
            </div>

            {/* Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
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
                const isFocused =
                  index === currentIndex && isActive && !isPaused;

                return (
                  <div
                    key={step.id}
                    className={classNames(
                      "bg-white rounded-xl p-5 border shadow-[0_1px_0_0_rgba(0,0,0,0.04)] transition-all duration-200",
                      isFocused
                        ? "border-orange-300 ring-2 ring-orange-100"
                        : "border-gray-100 hover:shadow-md"
                    )}
                  >
                    {/* Header row */}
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
                        {/* Focus start for this task */}
                        <button
                          onClick={() => startSprint(index, selectedTimer)}
                          className="inline-flex items-center gap-1 text-xs border rounded-full px-2 py-1 bg-gray-50 text-gray-700 border-gray-200 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-200"
                          title="Focus this task"
                        >
                          <Timer className="h-3 w-3" />
                          Focus
                        </button>

                        {/* estimate chip */}
                        <span className="inline-flex items-center gap-1 text-xs border rounded-full px-2 py-1 bg-gray-50 text-gray-700 border-gray-200">
                          <Timer className="h-3 w-3" />
                          {formatMinutes(est)}
                        </span>

                        {/* done pill */}
                        <button
                          onClick={() =>
                            setSteps((prev) =>
                              prev.map((s) =>
                                s.id === step.id
                                  ? { ...s, isCompleted: !s.isCompleted }
                                  : s
                              )
                            )
                          }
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

                    {/* Sub info row */}
                    <div className="mt-3 flex items-center flex-wrap gap-2">
                      <span
                        className={classNames(
                          "inline-flex items-center text-[11px] font-medium border rounded-full px-2 py-0.5",
                          categoryStyle(cat)
                        )}
                        title={cat || "uncategorized"}
                      >
                        {cat || "uncategorized"}
                      </span>

                      {depCount > 0 && (
                        <span className="inline-flex items-center text-[11px] font-medium border rounded-full px-2 py-0.5 bg-slate-50 text-slate-700 border-slate-200">
                          {depCount} dep{depCount > 1 ? "s" : ""}
                        </span>
                      )}

                      {/* Confidence meter */}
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

                    {/* Description (clamped) */}
                    <p
                      className="mt-3 text-sm text-gray-600 leading-relaxed"
                      style={clamp2}
                    >
                      {step.description}
                    </p>

                    {/* Actions row */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingStep(step.id)}
                          className="text-xs px-2 py-1 rounded-lg border border-gray-200 text-gray-600 hover:text-orange-600 hover:border-orange-200 transition-colors"
                          title="Edit"
                        >
                          <span className="inline-flex items-center gap-1">
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </span>
                        </button>

                        {index > 0 && (
                          <button
                            onClick={() => handleMergeSteps(step.id)}
                            className="text-xs px-2 py-1 rounded-lg border border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-200 transition-colors"
                            title="Merge with previous"
                          >
                            <span className="inline-flex items-center gap-1">
                              <LinkIcon className="h-3.5 w-3.5" /> Merge
                            </span>
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteStep(step.id)}
                          className="text-xs px-2 py-1 rounded-lg border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200 transition-colors"
                          title="Delete"
                        >
                          <span className="inline-flex items-center gap-1">
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </span>
                        </button>
                      </div>

                      <button
                        onClick={() => toggleDetails(step.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                        aria-expanded={isOpen}
                      >
                        {isOpen ? "Hide details" : "Details"}
                      </button>
                    </div>

                    {/* Inline editor */}
                    {editingStep === step.id && (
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
                    )}

                    {/* Collapsible: acceptance criteria & deps */}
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

            {/* Add Step Button */}
            <button
              onClick={handleAddStep}
              className="w-full border-2 border-dashed border-gray-200 rounded-xl p-6 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 flex items-center justify-center space-x-2 text-gray-500 hover:text-orange-600"
            >
              <Plus className="h-5 w-5" />
              <span>Add New Step</span>
            </button>
          </div>

          {/* Sprint Mode Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-24">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Choose Your Sprint Time
              </h2>
              <p className="text-gray-600">
                Short focus bursts help you stay concentrated and motivated
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {timerOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => !isActive && setSelectedTimer(option.value)}
                  disabled={isActive}
                  className={classNames(
                    "p-6 rounded-xl border-2 transition-all duration-200",
                    selectedTimer === option.value
                      ? "border-orange-500 bg-orange-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
                    isActive && "opacity-60 cursor-not-allowed"
                  )}
                >
                  <div className="flex items-center justify-center mb-4">
                    <div
                      className={classNames(
                        "w-12 h-12 rounded-xl flex items-center justify-center",
                        selectedTimer === option.value
                          ? "bg-orange-100"
                          : "bg-gray-100"
                      )}
                    >
                      <Timer
                        className={classNames(
                          "h-6 w-6",
                          selectedTimer === option.value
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
                        selectedTimer === option.value
                          ? "text-orange-900"
                          : "text-gray-900"
                      )}
                    >
                      {option.label}
                    </div>
                    <div
                      className={classNames(
                        "text-sm",
                        selectedTimer === option.value
                          ? "text-orange-600"
                          : "text-gray-500"
                      )}
                    >
                      {option.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={handleStartSprint}
                disabled={isActive}
                className={classNames(
                  "inline-flex items-center space-x-3 px-8 py-4 rounded-xl font-semibold text-white transition-all duration-300",
                  isActive
                    ? "bg-gray-400 cursor-not-allowed"
                    : "hover:scale-105 hover:shadow-lg"
                )}
                style={{
                  backgroundColor: isActive ? undefined : "var(--orange-500)",
                }}
              >
                <Play className="h-5 w-5" />
                <span>Start {selectedTimer} Minute Sprint</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              <p className="text-sm text-gray-500 mt-4">
                You have {steps.length} steps ready •{" "}
                {steps.filter((s) => s.isCompleted).length} completed
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Sticky Bottom Timer Bar */}
      {(isActive || finished) && (
        <div className="fixed bottom-0 left-0 right-0 z-40">
          <div className="container flex justify-center"></div>
          <div className="mx-auto max-w-5xl">
            <Seedling />
            <div className="m-3 rounded-2xl border border-gray-200 bg-white shadow-xl">
              {/* progress */}
              <div className="h-1.5 bg-gray-100 rounded-t-2xl overflow-hidden">
                <div
                  className="h-1.5 bg-orange-500"
                  style={{
                    width: `${progressPct}%`,
                    transition: "width 200ms linear",
                  }}
                />
              </div>

              <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-xs uppercase tracking-wide text-gray-500">
                    Now focusing
                  </div>
                  <div className="font-semibold text-gray-900 truncate">
                    {currentStep ? currentStep.title : "—"}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-2xl tabular-nums font-semibold w-24 text-center">
                    {formatClock(remainingSec)}
                  </div>

                  {!isPaused ? (
                    <button
                      onClick={pauseSprint}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                      title="Pause (Space)"
                    >
                      <Pause className="h-4 w-4" />
                      Pause
                    </button>
                  ) : (
                    <button
                      onClick={resumeSprint}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                      title="Resume (Space)"
                    >
                      <Play className="h-4 w-4" />
                      Resume
                    </button>
                  )}

                  <button
                    onClick={resetSprint}
                    className="hidden md:inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                    title="Reset"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </button>

                  <button
                    onClick={completeAndNext}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                    title="Mark complete & next"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Complete & Next
                  </button>

                  <button
                    onClick={stopSprint}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                    title="Stop"
                  >
                    <Square className="h-4 w-4" />
                    Stop
                  </button>
                </div>
              </div>

              {finished && (
                <div className="px-4 pb-4 md:px-5 md:pb-5 -mt-2">
                  <div className="text-sm text-gray-700 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
                    Time&apos;s up! Nice work. You can start another sprint or
                    move to the next task.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
