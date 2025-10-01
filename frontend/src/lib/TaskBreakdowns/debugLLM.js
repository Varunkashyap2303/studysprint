// src/lib/debugLLM.js
import { jsonrepair } from "jsonrepair";

export const safeTrunc = (s, n = 600) =>
  String(s || "").slice(0, n);

function toText(msg) {
  const c = msg?.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.map(p => (typeof p === "string" ? p : p?.text ?? "")).join("");
  return "";
}

function stripFences(s) {
  if (!s) return "";
  let t = s.trim();
  if (t.startsWith("```")) t = t.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
  return t.replace(/^\uFEFF/, "").trim();
}

function tryParse(x) { try { return JSON.parse(x); } catch { return null; } }

function sliceBalancedJson(s) {
  const str = String(s);
  let start = -1, depth = 0, inStr = false, esc = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === "{") { if (depth === 0) start = i; depth++; }
    else if (ch === "}") { depth--; if (depth === 0 && start !== -1) return str.slice(start, i + 1); }
  }
  return null;
}

export async function parseOrRepair(raw) {
  if (!raw) return null;
  let p = tryParse(raw); if (p) return p;
  const nf = stripFences(raw);
  p = tryParse(nf); if (p) return p;
  const cand = sliceBalancedJson(nf);
  if (cand) {
    p = tryParse(cand.replace(/,\s*([}\]])/g, "$1"));
    if (p) return p;
  }
  try { return tryParse(jsonrepair(nf)); } catch { return null; }
}

export async function callJsonChain(chain, vars) {
  const msg = await chain.invoke(vars);
  const raw = toText(msg);
  const json = await parseOrRepair(raw);
  return { raw, json };
}
