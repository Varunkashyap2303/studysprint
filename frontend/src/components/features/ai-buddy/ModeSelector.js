"use client";
import { useEffect } from "react";

export default function AiBuddyModeModal({
  open,
  onClose,
  onConfirm,
  value,
  setValue,
}) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-2xl">
          <div className="px-6 pt-5">
            <h3 className="text-lg font-semibold text-gray-900">AI Buddy</h3>
            <p className="mt-2 text-sm text-gray-700">
              Do you want an AI Buddy cheer you up and keep you company while
              you study? Choose a mode below.
            </p>
          </div>

          <div className="px-6 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {["ENCOURAGING", "MINIMAL", "SILENT"].map((m) => (
                <button
                  key={m}
                  onClick={() => setValue(m)}
                  className={[
                    "rounded-xl border px-4 py-3 text-sm font-medium",
                    value === m
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-gray-200 bg-white hover:bg-gray-50",
                  ].join(" ")}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 px-6 pb-5">
            <button
              onClick={onClose}
              className="text-sm px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              Not now
            </button>
            <button
              onClick={() => onConfirm(value)}
              className="text-sm px-4 py-2 rounded-lg text-white"
              style={{ backgroundColor: "var(--orange-500)" }}
            >
              Start Sprint
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
