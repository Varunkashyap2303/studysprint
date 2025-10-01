// Simple topic signature from the brief: top unigrams + bigrams.
// No external libraries; fast and small.

const STOP = new Set([
  "the","a","an","and","or","but","so","if","then","than","that","this","these","those","to","for","of","in","on",
  "by","with","from","as","at","it","its","be","is","are","was","were","am","will","can","could","should","would",
  "about","into","over","under","up","down","your","you","we","our","us","they","their","them","i","me","my","mine",
  "not","no","yes","do","does","did","done","have","has","had","more","most","some","any","all","each","every",
  "who","whom","which","what","when","where","why","how"
]);

function tokenize(s) {
  const cleaned = (s || "")
    .toLowerCase()
    .replace(/[\u0000-\u001f]/g, " ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ");
  return cleaned.split(/\s+/).filter(Boolean);
}

function countTerms(tokens, n = 1) {
  const map = new Map();
  for (let i = 0; i <= tokens.length - n; i++) {
    const gram = tokens.slice(i, i + n);
    if (n === 1) {
      const w = gram[0];
      if (w.length < 3 || STOP.has(w)) continue;
    } else {
      // reject grams containing stopwords at edges
      if (STOP.has(gram[0]) || STOP.has(gram[gram.length - 1])) continue;
      if (gram.some((w) => w.length < 3)) continue;
    }
    const key = gram.join(" ");
    map.set(key, (map.get(key) || 0) + 1);
  }
  return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
}

export function topicSignature(text, { max = 12 } = {}) {
  const tokens = tokenize(text);
  const unis = countTerms(tokens, 1).slice(0, 20).map(([t]) => t);
  const bis = countTerms(tokens, 2).slice(0, 20).map(([t]) => t);
  const out = [];
  const seen = new Set();
  for (const t of [...bis, ...unis]) {
    if (!seen.has(t)) {
      out.push(t);
      seen.add(t);
    }
    if (out.length >= max) break;
  }
  return out;
}
