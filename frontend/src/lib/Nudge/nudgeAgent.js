"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createNudgeService } from "@/lib/Nudge/nudgeService"; // ← 依你的專案路徑調整

/**
 * NudgeAgent
 * - props:
 *    initialMode?: "ENCOURAGING" | "MINIMAL" | "SILENT"
 *    initialBodyDoubling?: boolean
 *    showControls?: boolean   // 是否顯示右下角小控制面板（方便你在頁面直接切換模式）
 *    position?: "right" | "left"
 * - 功能：
 *    1) 啟動 nudgeService，訂閱並顯示 nudge
 *    2) 偵測實際使用行為：mousemove / keydown / click / scroll / visibilitychange
 *    3) 對外提供全域 API（window.nudges.*）供你的頁面呼叫：setActiveTask / recordTaskCreated / recordTaskCompleted / pushManual
 */

export default function NudgeAgent({
  initialMode = "ENCOURAGING",
  initialBodyDoubling = false,
  showControls = true,
  position = "right",
}) {
  const serviceRef = useRef(null);
  const [mode, setMode] = useState(initialMode);
  const [bodyDoubling, setBodyDoubling] = useState(!!initialBodyDoubling);

  const [nudge, setNudge] = useState(null);
  const [open, setOpen] = useState(false);

  // ----- 建立/啟動 service -----
  useEffect(() => {
    if (serviceRef.current) return;

    // 你也可以把這些測試參數拔掉，回到 defaultPrefs
    const service = createNudgeService({
      engagementMode: initialMode,
    });

    // 沒有 active task 很多邏輯不會觸發，先給一個預設（之後你可在任務切換時呼叫 setActiveTask）
    service.setActiveTask("focus-task");

    const unsub = service.subscribe((n) => {
      setNudge(n);
      setOpen(true);
    });

    service.setBodyDoubling(initialBodyDoubling);
    service.start();
    serviceRef.current = { service, unsub };

    // 對外暴露全域 API，讓其他組件可以直接觸發
    window.nudges = {
      setMode: (m) => service.setMode(m),
      setBodyDoubling: (b) => service.setBodyDoubling(!!b),
      setActiveTask: (id) => service.setActiveTask(id),
      recordTaskCreated: () => service.recordTaskCreated(),
      recordTaskCompleted: () => service.recordTaskCompleted(),
      recordInteraction: () => service.recordInteraction(),
      // 手動推一則自訂訊息（例如後端 webhook）
      pushManual: (text, title = "AI Buddy") => {
        setNudge({
          id: `manual-${Date.now()}`,
          kind: "MANUAL",
          title,
          message: String(text || ""),
          cta: null,
          createdAt: Date.now(),
        });
        setOpen(true);
      },
      getMode: () => service.getMode(),
      getElapsedMs: () => service.getElapsedMs(),
    };

    return () => {
      unsub();
      service.stop();
      serviceRef.current = null;
      if (window.nudges) delete window.nudges;
    };
  }, [initialMode, initialBodyDoubling]);

  // ----- 同步 props 控制（使用者從 UI 切 mode / 勾 bodyDoubling） -----
  useEffect(() => {
    if (!serviceRef.current) return;
    serviceRef.current.service.setMode(mode);
  }, [mode]);
  useEffect(() => {
    if (!serviceRef.current) return;
    serviceRef.current.service.setBodyDoubling(bodyDoubling);
  }, [bodyDoubling]);

  // ----- 偵測實際使用行為 → 通知 service.recordInteraction() -----
  useEffect(() => {
    if (!serviceRef.current) return;

    const service = serviceRef.current.service;
    let lastHit = 0;
    const throttleMs = 3000; // 3 秒內多次互動只記一次，避免洗版

    const hit = () => {
      const now = Date.now();
      if (now - lastHit > throttleMs) {
        lastHit = now;
        service.recordInteraction();
      }
    };

    const onMove = hit;
    const onKey = hit;
    const onClick = hit;
    const onScroll = hit;
    const onVisible = () => {
      if (document.visibilityState === "visible") hit();
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // ----- UI -----
  const side = position === "left" ? "left-4 sm:left-6" : "right-4 sm:right-6";

  return (
    <>
      {/* 對話泡泡（收到 nudge 時彈出） */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className={`fixed z-50 bottom-24 sm:bottom-28 ${side} max-w-[90vw]`}
        style={{ width: 360 }}
      >
        <div
          className={`transform transition-all duration-200 ${
            open
              ? "translate-y-0 opacity-100"
              : "translate-y-2 opacity-0 pointer-events-none"
          }`}
        >
          <div className="rounded-2xl border border-gray-200 bg-white shadow-2xl">
            <div className="flex items-center gap-2 px-4 pt-3">
              <div className="h-7 w-7 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center">
                <SproutIcon className="h-4 w-4" />
              </div>
              <div className="text-sm font-medium text-gray-800">AI Buddy</div>
              <button
                className="ml-auto p-1 text-gray-400 hover:text-gray-600"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <div className="px-4 pb-4 pt-2">
              <div className="text-xs uppercase tracking-wide text-gray-500">
                {nudge?.kind ?? "—"}
              </div>
              <div className="font-semibold text-gray-800 mt-0.5">
                {nudge?.title ?? "—"}
              </div>
              <p className="text-sm text-gray-700 mt-1">
                {nudge?.message ?? "—"}
              </p>

              {nudge?.cta && (
                <div className="mt-3">
                  <button
                    onClick={() => {
                      // 這裡依你的 CTA 行為接入（暫時關閉泡泡即可）
                      setOpen(false);
                      // 也可以在這裡 dispatch 事件讓你的頁面去做事
                      // window.dispatchEvent(new CustomEvent("nudge:cta", { detail: nudge.cta }))
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50"
                  >
                    {nudge.cta.label}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 右下角小控制面板（可關閉） */}
      {showControls && (
        <div className={`fixed z-50 bottom-4 sm:bottom-6 ${side}`}>
          <div className="rounded-2xl border border-gray-200 bg-white shadow-xl p-3 flex items-center gap-2">
            <SproutIcon className="h-5 w-5" />
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="text-sm rounded-lg border border-gray-300 bg-white px-2 py-1"
            >
              <option value="ENCOURAGING">Encouraging</option>
              <option value="MINIMAL">Minimal</option>
              <option value="SILENT">Silent</option>
            </select>

            <label className="flex items-center gap-1 text-sm text-gray-700 ml-1">
              <input
                type="checkbox"
                className="rounded border-gray-300"
                checked={bodyDoubling}
                onChange={(e) => setBodyDoubling(e.target.checked)}
              />
              Body-Doubling
            </label>

            <button
              onClick={() => window.nudges?.pushManual?.("This is for demo）")}
              className="ml-1 text-xs px-2 py-1 rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              Push demo
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function SproutIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 22v-8"
        stroke="#f97316"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 14c0-4.418-3.582-8-8-8 0 4.418 3.582 8 8 8Z"
        stroke="#f97316"
        strokeWidth="2"
      />
      <path
        d="M12 14c0-4.418 3.582-8 8-8 0 4.418-3.582 8-8 8Z"
        stroke="#f97316"
        strokeWidth="2"
      />
    </svg>
  );
}
function CloseIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M6 6l12 12M18 6l-12 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
