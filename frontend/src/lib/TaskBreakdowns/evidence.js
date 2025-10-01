// Lightweight evidence extraction from raw brief text.
// Picks high-signal sentences + short headers. No external deps.

const SIGNAL = [
  "objective","aim","goal","deliverable","deliverables","task","tasks",
  "requirement","requirements","deadline","due","date","time","weight",
  "marks","grading","assessment","criteria","rubric","length","words",
  "pages","format","structure","section","sections","introduction",
  "method","methods","methodology","results","discussion","conclusion",
  "reference","references","citation","apa","harvard","ieee","mla",
  "submission","submit","file","pdf","docx","code","dataset","report",
  "essay","presentation","poster","video","slides","outline","topic",
  "choose","select","research","analysis","implementation","design",
  "prototype","experiment","evaluation"
];

function splitSentences(text) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!t) return [];
  // Naive sentence split, keeps abbreviations okay-ish
  return t.split(/(?<=[.!?])\s+(?=[A-Z(])/).map(s => s.trim()).filter(Boolean);
}

function scoreSentence(s) {
  let score = 0;
  const low = s.toLowerCase();
  for (const k of SIGNAL) if (low.includes(k)) score += 2;
  // Prefer concise constraints/specs
  const len = s.length;
  if (len >= 60 && len <= 320) score += 2;
  if (/[:\-–•]/.test(s)) score += 1;
  if (/\b\d{3,4}\b/.test(s)) score += 1; // word count, dates, etc.
  if (/\b\d+%/.test(s)) score += 1; // weighting
  return score;
}

export function buildEvidence(briefText, { max = 24 } = {}) {
  // 1) Sentences
  const sents = splitSentences(briefText);
  const ranked = sents
    .map((s, i) => ({ s, i, score: scoreSentence(s) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max);

  // 2) Small dedupe by lowercase normalized content
  const seen = new Set();
  const items = [];
  for (const { s } of ranked) {
    const key = s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "");
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(s);
    if (items.length >= max) break;
  }

  // 3) ID them
  return items.map((text, idx) => ({
    id: `E-${String(idx + 1).padStart(3, "0")}`,
    text,
  }));
}
