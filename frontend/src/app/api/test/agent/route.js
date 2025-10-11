// src/app/api/test/agent/route.js
import { NextResponse } from "next/server";
import { runAgentGraph } from "@/lib/InteractiveLearning/langgraph.js";
import { AgenticOutputSchema } from "@/lib/InteractiveLearning/schema.js";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const bodyText = await req.text();                       // <-- get raw body first
    // Helpful debug:
    console.log("[/api/test/agent] raw body len:", bodyText.length, "preview:", bodyText.slice(0, 60));

    let body;
    try { body = JSON.parse(bodyText); } catch { body = {}; }
    const rawText = typeof body?.rawText === "string" ? body.rawText : "";

    console.log("[/api/test/agent] rawText len:", rawText.trim().length);

    if (rawText.trim().length < 50) {
      return NextResponse.json({ error: "Provide rawText (>= 50 chars)" }, { status: 400 });
    }

    // Either form works — stick to one for consistency:
    const result = await runAgentGraph({ rawText });         // normalized path in your code

    const safe = AgenticOutputSchema.parse(result);
    return NextResponse.json(safe);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err?.message || "Agent test failed" }, { status: 500 });
  }
}
