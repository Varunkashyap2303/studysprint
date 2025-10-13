"use client";
import { ArrowLeft, Monitor, Minimize2, CheckCircle2 } from "lucide-react";
import { useRef, useEffect } from "react";

const cn = (...c) => c.filter(Boolean).join(" ");

export default function MinimalModeView({
  onBack,
  setFocusMode,
  onCompleteTask, // called when user marks current task as done
  focusMode = "minimal",
  elapsedProgress = 0, // 0-100
  currentTaskTitle = "Untitled task",
  pdfUrl = null,
}) {
  const didExitRef = useRef(false);
  useEffect(() => {
    const pct = Math.max(
      0,
      Math.min(100, Math.round(Number(elapsedProgress) || 0))
    );
    if (!didExitRef.current && pct >= 100) {
      didExitRef.current = true;
      setFocusMode?.("normal");
    }
  }, [elapsedProgress, setFocusMode]);

  const pct = Math.max(
    0,
    Math.min(100, Math.round(Number(elapsedProgress) || 0))
  );

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-gray-50">
        <button
          onClick={onBack}
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </button>

        <div className="flex items-center space-x-4">
          <span className="text-xs text-gray-400 font-medium">
            Press M to toggle
          </span>
          <div className="flex items-center bg-gray-50 rounded-full p-1">
            <button
              onClick={() => setFocusMode?.("normal")}
              className={cn(
                "flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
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
              className={cn(
                "flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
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
      </div>

      {/* Two-column */}
      <div className="flex-1 flex overflow-hidden pr-8">
        {/* Left: progress + current task + complete */}
        <div className="w-96 flex flex-col justify-center items-center px-8 py-12 bg-gray-50/30">
          <div className="text-center space-y-8 max-w-sm">
            {/* Progress */}
            <div className="space-y-3">
              <div
                className="font-bold text-gray-900 tracking-tight tabular-nums"
                style={{
                  fontSize: "3.5rem",
                  lineHeight: "0.9",
                  letterSpacing: "-0.02em",
                }}
                aria-label="Progress percentage"
              >
                {pct}%
              </div>
              <div className="text-lg text-gray-400 font-medium">complete</div>
            </div>

            {/* Current task title */}
            <div className="space-y-3">
              <div className="text-xs text-gray-400 uppercase tracking-widest font-medium">
                Current Task
              </div>
              <div className="text-lg text-gray-600 font-medium leading-relaxed">
                {currentTaskTitle}
              </div>
            </div>

            {/* Mark as done */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onCompleteTask?.()}
                className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Mark as done
              </button>
            </div>
          </div>
        </div>

        {/* Right: PDF */}
        <div className="flex-1 bg-gray-100 flex items-center justify-center">
          {pdfUrl ? (
            <iframe
              src={pdfUrl}
              className="w-full h-full border-0"
              title="Study Material"
            />
          ) : (
            <div className="text-center text-gray-500">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                <span className="text-2xl">📄</span>
              </div>
              <p className="text-lg font-medium mb-2">No document uploaded</p>
              <p className="text-sm">Focus on your tasks</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
