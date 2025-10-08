"use client";
import { ArrowLeft, Monitor, Minimize2 } from "lucide-react";

// tiny util just like in page.js
const classNames = (...c) => c.filter(Boolean).join(" ");

export default function MinimalModeView({
  // callbacks
  onBack,
  setFocusMode,

  // state-like props
  focusMode = "normal", // 'normal' | 'minimal'
  elapsedProgress = 0, // number 0-100
  currentTask = null, // { title?: string }
  completedTasks = 0, // number
  tasks = [], // array
  pdfUrl = null, // string | null
}) {
  const done = Math.max(0, Math.round(Number(elapsedProgress) || 0));
  const remaining = Math.max(0, tasks.length - completedTasks);

  return (
    <div className="h-screen bg-white flex flex-col study-workspace-container">
      {/* Header with Back + Mode Switcher */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-gray-50">
        <button
          onClick={onBack}
          className="flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          <span className="text-sm">Back</span>
        </button>

        {/* Mode Switcher (keeps your two-button style, with page.js-like classes) */}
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
      </div>

      {/* Two-Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Progress & Current Task */}
        <div className="w-96 flex flex-col justify-center items-center px-8 py-12 bg-gray-50/30">
          <div className="text-center space-y-12 max-w-sm">
            {/* Progress Percentage */}
            <div className="space-y-4">
              <div
                className="font-bold text-gray-900 tracking-tight tabular-nums"
                style={{
                  fontSize: "3.5rem",
                  lineHeight: "0.9",
                  letterSpacing: "-0.02em",
                }}
                aria-label="Progress percentage"
              >
                {done}%
              </div>
              <div className="text-lg text-gray-400 font-medium">complete</div>
            </div>

            {/* Current Task */}
            {currentTask?.title && (
              <div className="space-y-3">
                <div className="text-xs text-gray-400 uppercase tracking-widest font-medium">
                  Current Task
                </div>
                <div className="text-lg text-gray-600 font-medium leading-relaxed">
                  {currentTask.title}
                </div>
              </div>
            )}

            {/* Simple Progress Indicator */}
            <div className="space-y-4 text-sm text-gray-400">
              <div className="flex items-center justify-center space-x-6">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="font-medium">{completedTasks}</span>
                </div>
                <div className="w-px h-4 bg-gray-200" />
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gray-300 rounded-full" />
                  <span className="font-medium">{remaining}</span>
                </div>
              </div>
              <div className="text-xs text-gray-400">completed / remaining</div>
            </div>
          </div>
        </div>

        {/* Right: PDF Reader */}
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
