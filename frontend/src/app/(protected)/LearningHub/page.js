"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  BookOpen,
  TrendingUp,
  Clock,
  Flame,
  Target,
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Brain,
  Layers,
  ArrowRight,
  ArrowLeft,
  Info,
  Shuffle,
  RotateCcw,
  Save,
  Play,
} from "lucide-react";
import { toast } from "sonner";

/* ============================ Local storage dashboard ============================ */

const DASHBOARD_KEY = "studyHub.dashboard.v1";
const DASHBOARD_VERSION = "v1";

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

function deriveView(internal) {
  const i = normalizeInternal(internal);
  const avgQuizScorePct =
    i.quizScoreCount > 0 ? clamp(i.quizScoreSum / i.quizScoreCount, 0, 100) : 0;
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
    avgQuizScorePct,
    totalStudyTimeMin: i.totalStudyTimeMin,
    dayStreak: i.dayStreak,
    quizMasteryPct,
    flashcardPracticePct,
  };
}

function loadDashboard() {
  const raw = readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS);
  return deriveView(raw);
}
function saveDashboard(patch = {}) {
  const current = normalizeInternal(readJSON(DASHBOARD_KEY, INTERNAL_DEFAULTS));
  const merged = normalizeInternal({
    ...current,
    ...patch,
    lastUpdatedTs: Date.now(),
  });
  writeJSON(DASHBOARD_KEY, merged);
  return deriveView(merged);
}
function recordQuizResult({ scorePct = 0, questionsCompleted = 0 } = {}) {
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
function addFlashcards(count = 0) {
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
function addStudyMinutes(min = 0) {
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
function markStudiedToday() {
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
function minutesToHHMM(min) {
  const h = Math.floor(min / 60);
  const m = Math.floor(min % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Updated just now";
  if (m < 60) return `Updated ${m}m ago`;
  const h = Math.floor(m / 60);
  return `Updated ${h}h ago`;
}

/* ============================ Page ============================ */

export default function LearningHub() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [quizType, setQuizType] = useState(null);
  const [questionCount, setQuestionCount] = useState(10);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  const [mcqQuestions, setMCQQuestions] = useState([]);
  const [selectedFlashcard, setSelectedFlashcard] = useState(0);

  const [progress, setProgress] = useState(0);
  const abortRef = useRef(null);

  const fileInputRef = useRef(null);

  const [processing, setProcessing] = useState(false);
  const [processingError, setProcessingError] = useState("");
  const [processedFlashcards, setProcessedFlashcards] = useState([]);
  const [processedMCQ, setProcessedMCQ] = useState([]);
  const uploadedKeyRef = useRef(null);

  const [db, setDb] = useState(loadDashboard());
  useEffect(() => {
    setDb(loadDashboard());
  }, []);
  useEffect(() => {
    window.dash = {
      load: loadDashboard,
      save: saveDashboard,
      recordQuizResult,
      addFlashcards,
      addStudyMinutes,
      markStudiedToday,
    };
    return () => {
      delete window.dash;
    };
  }, []);
  useEffect(() => {
    if (activeTab === "dashboard") {
      setDb(markStudiedToday());
    }
  }, [activeTab]);

  /* ------------ Upload + Process ------------ */

  const validateFile = (file) => {
    const maxSize = 25 * 1024 * 1024;
    if (!file.type.includes("pdf"))
      return "Only PDF files are allowed. Please choose a .pdf.";
    if (file.size > maxSize)
      return "This file is too large. Max size is 25 MB.";
    return "";
  };

  async function uploadToS3(file) {
    const presignRes = await fetch("/api/s3-IL-upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type || "application/pdf",
      }),
    });
    if (!presignRes.ok) throw new Error("Failed to get upload URL");
    const { url, key } = await presignRes.json();

    setProgress(0);
    await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", url, true);
      xhr.setRequestHeader("Content-Type", file.type || "application/pdf");

      abortRef.current = () => {
        try {
          xhr.abort();
        } catch {}
        setProgress(0);
        abortRef.current = null;
      };

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const pct = Math.round((e.loaded / e.total) * 100);
          setProgress(pct);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setProgress(100);
          abortRef.current = null;
          resolve();
        } else {
          abortRef.current = null;
          reject(new Error(`Upload failed: ${xhr.status}`));
        }
      };
      xhr.onerror = () => {
        abortRef.current = null;
        reject(new Error("Network error during upload"));
      };
      xhr.onabort = () => {
        abortRef.current = null;
        reject(new Error("Upload aborted"));
      };

      xhr.send(file);
    });

    const publicUrl = `https://${
      process.env.NEXT_PUBLIC_S3_PUBLIC_BASE_IL ??
      `${process.env.S3_BUCKET_IL || ""}.s3.${
        process.env.AWS_REGION || ""
      }.amazonaws.com`
    }/${key}`;

    return { key, publicUrl };
  }

  // single parser for both flashcards and mcq
  function parseIlResponse(data) {
    const fc = Array.isArray(data?.flashcards)
      ? data.flashcards
          .map((x, i) => ({
            id: `fc-${i}`,
            term: String(x?.front ?? x?.term ?? `Term ${i + 1}`),
            definition: String(x?.back ?? x?.definition ?? "Definition"),
          }))
          .filter((v) => v.term && v.definition)
      : [];

    const mcqArr = Array.isArray(data?.quizzes)
      ? data.quizzes
          .filter((q) => String(q?.type).toLowerCase() === "mcq")
          .map((q, i) => {
            const options = Array.isArray(q?.choices)
              ? q.choices.map((c) => String(c?.text ?? "")).filter(Boolean)
              : [];
            let correctIdx = -1;
            if (Array.isArray(q?.choices))
              correctIdx = q.choices.findIndex((c) => !!c?.correct);
            if (correctIdx < 0) correctIdx = 0;
            return {
              id: `mcq-${i}`,
              question: String(q?.question ?? `Question ${i + 1}`),
              options: options.length ? options : ["A", "B", "C", "D"],
              correctAnswer: Math.max(
                0,
                Math.min(correctIdx, (options.length || 1) - 1)
              ),
              explanation: q?.answer_explanation
                ? String(q.answer_explanation)
                : undefined,
            };
          })
          .filter((v) => v.question && v.options?.length >= 2)
      : [];

    return { fc, mcqArr };
  }

  async function processIl(key, { useRAG = true, persist = true, docId } = {}) {
    setProcessing(true);
    setProcessingError("");
    try {
      const res = await fetch("/api/il/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, useRAG, persist, docId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Process failed");

      const { fc, mcqArr } = parseIlResponse(data);
      setProcessedFlashcards(fc);
      setProcessedMCQ(mcqArr);
      return data;
    } catch (err) {
      setProcessingError(err.message || "Process failed");
      setProcessedFlashcards([]);
      setProcessedMCQ([]);
      return null;
    } finally {
      setProcessing(false);
    }
  }

  const handleFileSelect = async (file) => {
    const error = validateFile(file);
    if (error) {
      setFileError(error);
      setUploadedFile(null);
      return;
    }
    setFileError("");
    setUploadedFile({ name: file.name, size: file.size, file });

    try {
      const { key } = await uploadToS3(file);
      uploadedKeyRef.current = key;

      await processIl(key, { useRAG: true, persist: true });

      toast.success("Upload complete");
      setDb(markStudiedToday());
    } catch (e) {
      if (e?.message === "Upload aborted") {
        toast.message?.("Upload canceled");
      } else {
        console.error(e);
        setFileError("Upload failed. Please try again.");
        toast.error("Upload failed");
      }
      setProgress(0);
    }
  };

  /* ------------ DnD ------------ */

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  }, []);
  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };
  const removeFile = () => {
    setUploadedFile(null);
    setFileError("");
    setProgress(0);
    abortRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  /* ------------ Dummy generators (kept for regenerate buttons) ------------ */

  const generateFlashcards = (count) => {
    const list = Array.from({ length: count }, (_, i) => ({
      id: `fc-${i}`,
      term: `Term ${i + 1}`,
      definition: `Definition for term ${i + 1}.`,
    }));
    setFlashcards(list);
    setDb(addFlashcards(count));
  };
  const generateMCQQuestions = (count) => {
    const list = Array.from({ length: count }, (_, i) => ({
      id: `mcq-${i}`,
      question: `Question ${
        i + 1
      }: What is the main concept discussed in section ${i + 1}?`,
      options: [
        `Option A for question ${i + 1}`,
        `Option B for question ${i + 1}`,
        `Option C for question ${i + 1}`,
        `Option D for question ${i + 1}`,
      ],
      correctAnswer: 0,
    }));
    setMCQQuestions(list);
  };

  /* ------------ Wizard nav ------------ */

  const handleNextStep = () => {
    if (currentStep === 1 && uploadedFile) {
      setCurrentStep(2);
      return;
    }
    if (currentStep === 2 && quizType) {
      if (quizType === "flashcards") {
        const picked = processedFlashcards.slice(0, questionCount);
        setFlashcards(picked);
        setDb(addFlashcards(picked.length));
      } else {
        const picked = processedMCQ.slice(0, questionCount);
        setMCQQuestions(picked);
      }
      setCurrentStep(3);
      return;
    }
  };
  const handlePrevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };
  const resetWizard = () => {
    setCurrentStep(1);
    setUploadedFile(null);
    setQuizType(null);
    setQuestionCount(10);
    setFileError("");
    setFlashcards([]);
    setMCQQuestions([]);
    setProcessing(false);
    setProcessingError("");
    setProcessedFlashcards([]);
    setProcessedMCQ([]);
    setProgress(0);
    abortRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  /* ------------ Dashboard view ------------ */

  const renderDashboard = () => {
    const lastUpdatedLabel = timeAgo(db.lastUpdatedTs);
    const masteryCount = Math.min(1000, Math.round(db.quizMasteryPct * 10));
    const flashcardCount = Math.min(
      1000,
      Math.round(db.flashcardPracticePct * 10)
    );

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                <Brain className="h-6 w-6 text-orange-500" />
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                title="Quizzes completed this week"
                aria-label="Quizzes completed this week"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-semibold text-gray-900">
                {db.quizzesThisWeek}
              </div>
              <div className="text-sm text-gray-600">Quizzes this week</div>
              <div className="text-xs text-gray-400 mt-2">
                {lastUpdatedLabel}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <Target className="h-6 w-6 text-blue-500" />
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                title="Average across all quizzes"
                aria-label="Average across all quizzes"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-semibold text-gray-900">
                {Math.round(db.avgQuizScorePct)}%
              </div>
              <div className="text-sm text-gray-600">Average quiz score</div>
              <div className="text-xs text-gray-400 mt-2">
                {lastUpdatedLabel}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center">
                <Clock className="h-6 w-6 text-teal-500" />
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                title="Total study time"
                aria-label="Total study time"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-semibold text-gray-900">
                {minutesToHHMM(db.totalStudyTimeMin)}
              </div>
              <div className="text-sm text-gray-600">Total study time</div>
              <div className="text-xs text-gray-400 mt-2">
                {lastUpdatedLabel}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                <Flame className="h-6 w-6 text-orange-500" />
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                title="Consecutive study days"
                aria-label="Consecutive study days"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-semibold text-gray-900">
                {db.dayStreak}
              </div>
              <div className="text-sm text-gray-600">Day Streak</div>
              <div className="text-xs text-gray-400 mt-2">
                {lastUpdatedLabel}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Quiz Mastery</h3>
                  <p className="text-xs text-gray-500">
                    Overall quiz completion
                  </p>
                </div>
              </div>
              <div className="text-2xl font-semibold text-gray-900">
                {Math.round(db.quizMasteryPct)}%
              </div>
            </div>
            <div className="space-y-2">
              <div
                className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round(db.quizMasteryPct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Quiz mastery ${Math.round(db.quizMasteryPct)}%`}
              >
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full transition-all duration-500"
                  style={{ width: `${db.quizMasteryPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  {Math.min(1000, Math.round(db.quizMasteryPct * 10))}
                </span>
                <span>1000</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                  <Layers className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Flashcard Practice
                  </h3>
                  <p className="text-xs text-gray-500">Flashcard completion</p>
                </div>
              </div>
              <div className="text-2xl font-semibold text-gray-900">
                {Math.round(db.flashcardPracticePct)}%
              </div>
            </div>
            <div className="space-y-2">
              <div
                className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round(db.flashcardPracticePct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Flashcard practice ${Math.round(
                  db.flashcardPracticePct
                )}%`}
              >
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500"
                  style={{ width: `${db.flashcardPracticePct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  {Math.min(1000, Math.round(db.flashcardPracticePct * 10))}
                </span>
                <span>1000</span>
              </div>
            </div>
          </div>
        </div>

        {db.quizzesThisWeek === 0 && (
          <div className="bg-gray-50 rounded-xl p-12 text-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <BookOpen className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              No activity yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start by uploading a PDF to create quizzes and flashcards.
            </p>
            <button
              onClick={() => setActiveTab("upload")}
              className="inline-flex items-center px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors duration-200"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Your First PDF
            </button>
          </div>
        )}
      </div>
    );
  };

  /* ------------ Upload wizard ------------ */

  const renderUploadWizard = () => {
    // Step 2 Next button enable rule: require processed data for chosen type and not processing
    const canProceedStep2 =
      quizType === "flashcards"
        ? !!processedFlashcards.length && !processing
        : quizType === "mcq"
        ? !!processedMCQ.length && !processing
        : false;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center space-x-4">
          <div className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors duration-200 ${
                currentStep >= 1
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {currentStep > 1 ? <CheckCircle2 className="h-5 w-5" /> : "1"}
            </div>
            <span className="ml-2 text-sm font-medium text-gray-700">
              Upload File
            </span>
          </div>

          <div
            className={`w-16 h-0.5 transition-colors duration-200 ${
              currentStep >= 2 ? "bg-orange-500" : "bg-gray-200"
            }`}
          />

          <div className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors duration-200 ${
                currentStep >= 2
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {currentStep > 2 ? <CheckCircle2 className="h-5 w-5" /> : "2"}
            </div>
            <span className="ml-2 text-sm font-medium text-gray-700">
              Choose Type
            </span>
          </div>

          <div
            className={`w-16 h-0.5 transition-colors duration-200 ${
              currentStep >= 3 ? "bg-orange-500" : "bg-gray-200"
            }`}
          />

          <div className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors duration-200 ${
                currentStep >= 3
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              3
            </div>
            <span className="ml-2 text-sm font-medium text-gray-700">
              Prepare Tasks
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Upload File
                </h2>
                <p className="text-gray-600">
                  Choose a PDF file to create your quiz or flashcards
                </p>
              </div>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${
                  isDragging
                    ? "border-orange-400 bg-orange-50"
                    : fileError
                    ? "border-red-300 bg-red-50"
                    : "border-gray-300 bg-gray-50 hover:border-orange-400 hover:bg-orange-50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileInputChange}
                  className="hidden"
                  aria-label="Upload PDF file"
                />

                <div className="space-y-4">
                  <div className="flex justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center">
                      <Upload
                        className={`h-8 w-8 ${
                          fileError ? "text-red-500" : "text-orange-500"
                        }`}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">
                      Drag files here or click to select
                    </p>
                    <p className="text-sm text-gray-500">Each file ≤ 25 MB</p>
                  </div>
                </div>
              </div>

              {abortRef.current && (
                <div className="flex items-center justify-between gap-4 p-4 bg-white border border-gray-200 rounded-xl">
                  <div className="flex-1">
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {progress}%
                    </div>
                  </div>
                  <button
                    className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium"
                    onClick={() => abortRef.current?.()}
                  >
                    Cancel upload
                  </button>
                </div>
              )}

              {fileError && (
                <div
                  className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-xl"
                  role="alert"
                  aria-live="polite"
                >
                  <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800">
                      {fileError}
                    </p>
                  </div>
                </div>
              )}

              {uploadedFile && (
                <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center">
                      <FileText className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {uploadedFile.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatFileSize(uploadedFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile();
                    }}
                    className="p-2 hover:bg-white rounded-lg transition-colors duration-200"
                    aria-label="Remove file"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setCurrentStep(2)}
                  disabled={!uploadedFile}
                  className={`inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                    uploadedFile
                      ? "bg-orange-500 hover:bg-orange-600 text-white"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Choose quiz type & length
                </h2>
                <p className="text-gray-600">
                  Select how you want to study from this material
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setQuizType("flashcards")}
                  className={`p-6 rounded-xl border-2 text-left transition-all duration-200 ${
                    quizType === "flashcards"
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 bg-white hover:border-orange-300"
                  }`}
                  aria-pressed={quizType === "flashcards"}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
                      <Layers className="h-6 w-6 text-orange-500" />
                    </div>
                    {quizType === "flashcards" && (
                      <CheckCircle2 className="h-6 w-6 text-orange-500" />
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Flashcards
                  </h3>
                  <p className="text-sm text-gray-600">
                    Interactive cards with terms and definitions
                  </p>
                </button>

                <button
                  onClick={() => setQuizType("mcq")}
                  className={`p-6 rounded-xl border-2 text-left transition-all duration-200 ${
                    quizType === "mcq"
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 bg-white hover:border-orange-300"
                  }`}
                  aria-pressed={quizType === "mcq"}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
                      <Brain className="h-6 w-6 text-orange-500" />
                    </div>
                    {quizType === "mcq" && (
                      <CheckCircle2 className="h-6 w-6 text-orange-500" />
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Multiple Choice Quiz
                  </h3>
                  <p className="text-sm text-gray-600">
                    Test your knowledge with MCQ questions
                  </p>
                </button>
              </div>

              {quizType && (
                <div className="space-y-3">
                  <label className="block font-medium text-gray-900">
                    Number of questions
                  </label>
                  <div className="inline-flex bg-gray-100 rounded-xl p-1">
                    {[5, 10, 15].map((count) => (
                      <button
                        key={count}
                        onClick={() => setQuestionCount(count)}
                        className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                          questionCount === count
                            ? "bg-white text-gray-900 shadow-sm"
                            : "text-gray-600 hover:text-gray-900"
                        }`}
                        aria-pressed={questionCount === count}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <button
                  onClick={handlePrevStep}
                  className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </button>
                <button
                  onClick={handleNextStep}
                  disabled={!quizType || !canProceedStep2}
                  className={`inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                    !quizType || !canProceedStep2
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-orange-500 hover:bg-orange-600 text-white"
                  }`}
                >
                  {processing ? "Processing..." : "Next"}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </button>
              </div>

              {processing && (
                <div className="text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  Processing your document...
                </div>
              )}
              {processingError && (
                <div className="text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  Could not process the document. Please re-upload or try
                  another file.
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && quizType === "flashcards" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                    Review Flashcards
                  </h2>
                  <p className="text-gray-600">
                    {flashcards.length} flashcards ready
                  </p>
                </div>
                {/* <div className="flex space-x-2">
                  <button
                    onClick={() => generateFlashcards(questionCount)}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Regenerate
                  </button>
                  <button className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200">
                    <Shuffle className="h-4 w-4 mr-2" />
                    Shuffle
                  </button>
                </div> */}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                  {flashcards.map((card, index) => (
                    <button
                      key={card.id}
                      onClick={() => setSelectedFlashcard(index)}
                      className={`w-full text-left p-4 rounded-lg border transition-all duration-200 ${
                        selectedFlashcard === index
                          ? "border-orange-500 bg-orange-50"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-medium text-gray-900">
                          {card.term}
                        </span>
                        <span className="text-xs text-gray-500">
                          #{index + 1}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-8 flex items-center justify-center min-h-80">
                  <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm">
                    <div className="text-center space-y-6">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                          Front
                        </p>
                        <h3 className="text-xl font-semibold text-gray-900">
                          {flashcards[selectedFlashcard]?.term}
                        </h3>
                      </div>
                      <div className="border-t border-gray-200 pt-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                          Back
                        </p>
                        <p className="text-gray-700">
                          {flashcards[selectedFlashcard]?.definition}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-4 border-t border-gray-100">
                <button
                  onClick={handlePrevStep}
                  className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </button>
                <div className="flex space-x-3">
                  {/* <button
                    onClick={() => {
                      toast.success("Flashcards saved to library!");
                      setDb(markStudiedToday());
                    }}
                    className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save to Library
                  </button> */}
                  <button
                    onClick={() => {
                      toast.success("Starting flashcard practice!");
                      setDb(addStudyMinutes(10));
                    }}
                    className="inline-flex items-center px-6 py-3 rounded-xl font-semibold bg-orange-500 hover:bg-orange-600 text-white transition-colors duration-200"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Practice
                  </button>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && quizType === "mcq" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                    Review Questions
                  </h2>
                  <p className="text-gray-600">
                    {mcqQuestions.length} questions ready
                  </p>
                </div>
                <div className="flex space-x-2">
                  {/* <button
                    onClick={() => generateMCQQuestions(questionCount)}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Regenerate
                  </button> */}
                  {/* <button className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200">
                    <Shuffle className="h-4 w-4 mr-2" />
                    Shuffle options
                  </button> */}
                </div>
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {mcqQuestions.map((q, qIndex) => (
                  <div
                    key={q.id}
                    className="bg-white rounded-lg border border-gray-200 p-6"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="font-medium text-gray-900 flex-1">
                        {q.question}
                      </h3>
                      <span className="text-xs text-gray-500 ml-2">
                        #{qIndex + 1}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {q.options.map((opt, oIndex) => {
                        const isCorrect = oIndex === q.correctAnswer;
                        return (
                          <div
                            key={oIndex}
                            className={`p-3 rounded-lg border transition-colors duration-200 ${
                              isCorrect
                                ? "border-green-300 bg-green-50"
                                : "border-gray-200 bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                                  isCorrect
                                    ? "bg-green-500 text-white"
                                    : "bg-white border border-gray-300 text-gray-600"
                                }`}
                              >
                                {String.fromCharCode(65 + oIndex)}
                              </div>
                              <span className="text-sm text-gray-700">
                                {opt}
                              </span>
                              {isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-4 border-t border-gray-100">
                <button
                  onClick={handlePrevStep}
                  className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </button>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      toast.success("Quiz saved to library!");
                      setDb(markStudiedToday());
                    }}
                    className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save to Library
                  </button>
                  <button
                    onClick={() => {
                      toast.success("Starting quiz!");
                      setDb(addStudyMinutes(15));
                    }}
                    className="inline-flex items-center px-6 py-3 rounded-xl font-semibold bg-orange-500 hover:bg-orange-600 text-white transition-colors duration-200"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Quiz
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  /* ------------ Layout ------------ */

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                  Notes & Learning Hub
                </h1>
                <p className="text-sm text-gray-600">
                  Track progress and build quizzes from your PDFs.
                </p>
              </div>
            </div>
          </div>

          <div className="flex space-x-1 bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                resetWizard();
              }}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === "dashboard"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              aria-pressed={activeTab === "dashboard"}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("upload")}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === "upload"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              aria-pressed={activeTab === "upload"}
            >
              Upload
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === "dashboard" ? renderDashboard() : renderUploadWizard()}
      </div>
    </div>
  );
}
