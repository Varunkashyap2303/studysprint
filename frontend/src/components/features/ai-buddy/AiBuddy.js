"use client";
import { useEffect, useState } from "react";
import { createNudgeService } from "@/lib/nudgeService"; // ← 路徑依你的專案調整

export default function NudgeTester() {
  const [nudge, setNudge] = useState(null);

  useEffect(() => {
    // create service
    const service = createNudgeService({
      engagementMode: "ENCOURAGING",
      idleMinutes: 1,
      encourageEveryMinutes: 0.1,
      longFocusMinutes: 0.2,
    });

    // set a fake test
    service.setActiveTask("demo-task");

    const unsub = service.subscribe((n) => {
      setNudge(n);
    });

    service.start();

    return () => {
      unsub();
      service.stop();
    };
  }, []);

  return (
    <div className="fixed bottom-24 right-6 z-50 max-w-xs">
      {nudge && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-2xl p-4 transition-all">
          <div className="font-semibold text-gray-800 mb-1">{nudge.title}</div>
          <p className="text-sm text-gray-700 mb-2">{nudge.message}</p>
          {nudge.cta && (
            <button
              onClick={() => setNudge(null)}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              {nudge.cta.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
