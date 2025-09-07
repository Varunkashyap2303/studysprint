"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { ClipboardCopy } from "lucide-react";
import { jsPDF } from "jspdf";

const TEMPLATES = {
  A: `Hi [Teacher’s Name],\n
My name is ____________, and I’m excited to be in your class this year.
Here are a few things about me:\n
- My strengths: ____________ (e.g., creative ideas, teamwork, humor)
- How I learn best: ____________ (e.g., hands-on activities, clear instructions)
- Challenges I face: ____________ (e.g., staying focused, rushing work)
- What helps me: ____________ (e.g., reminders, short breaks, step-by-step tasks)
\nThank you for taking the time to get to know me!
\nSincerely,
[Your Name]
`,

  B: `Hi [Teacher’s Name],\n
Here are strategies that support my learning:
- I sometimes need ____________ (e.g., extra time for assignments)
- I work better when I sit ____________ (e.g., near the teacher, front row)
- I stay focused when I can ____________ (e.g., take short breaks)
- Clear, step-by-step instructions help me most.
Could we discuss ways to make these possible in class?
\nThank you for your support,
\nSincerely,
[Your Name]
`,

  C: `Hi, I’m ____________.\n
- Strengths: ____________ (e.g., creative, curious, friendly)
- Challenges: ____________ (e.g., staying focused, rushing work)\n
- Supports I need:
      >____________ (e.g., clear written instructions)
      >____________ (e.g., extra time for tests)
      >____________ (e.g., short breaks)
      >____________ (e.g., quiet place if distracted)\n
Thanks for supporting me this year!\n
Sincerely,
[Your Name]
`,

  D: `Subject: Request for Learning Accommodations\n
Dear [Teacher/School Counselor],\n
My name is ____________, and I am in your ____________ (class/grade).
Because of ADHD, I sometimes find ____________ (e.g., staying on task, finishing long assignments) difficult.\n
I would like to request the following supports:
- ____________ (e.g., extra time on tests)
- ____________ (e.g., written instructions)
- ____________ (e.g., breaks during class)
These have worked well for me before. I’d be happy to meet with you to discuss this.\n
Thank you for understanding,

Sincerely,
[Your Name]
`,

  E: `Hi [Teacher’s Name],\n
Sometimes in class I may:
- ____________ (e.g., lose focus during long instructions)
- ____________ (e.g., feel rushed with big assignments)
- ____________ (e.g., need reminders to stay on track)\n
It helps when I can:
- ____________ (e.g., get instructions in smaller steps)
- ____________ (e.g., take short breaks or use a fidget)
- ____________ (e.g., have extra time to finish work)
Thanks for your support!\n
Sincerely,
[Your Name]
`,

  F: `Hi [Classmate/Teacher],\n
When we work in groups, I do best when:
- ___________ (e.g., roles are clear)
- ___________ (e.g., tasks are broken into smaller parts)
- ___________ (e.g., someone helps keep track of time)\n
I bring these strengths:
 ____________ (e.g., good ideas, energy, humor)
Thanks for helping me do my best!

Sincerely,
[Your Name]`,
};

export default function AdvocacyComposer({ onExportReady }) {
  const [selected, setSelected] = useState("A");
  const [text, setText] = useState(TEMPLATES["A"]);

  const handleChange = (val) => {
    setSelected(val);
    setText(TEMPLATES[val]);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied!");
    } catch {
      alert("Copy failed. Long-press to select and copy.");
    }
  };

  const tips = useMemo(
    () => [
      "Replace [Teacher’s Name] / [Your Name]",
      "Fill the ______ blanks",
      "Edit anything you want",
    ],
    []
  );

  const exportToPDF = useCallback(() => {
    if (!text?.trim()) {
      alert("Your letter is empty. Please add some text first.");
      return;
    }

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 48;
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const usable = pageW - margin * 2;
    const fontSize = 12;
    const lineH = 18;

    // 1) Sanitize unsupported glyphs + make long runs breakable
    const sanitizeForPdf = (s) =>
      s
        .replace(/☐/g, "[ ]")
        .replace(/•/g, "-")
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[–—]/g, "-");

    const breakLongTokens = (s) =>
      s
        .replace(/_{6,}/g, (m) => m.match(/.{1,12}/g).join(" "))
        .replace(/([^\s]{24,})/g, (m) => m.match(/.{1,24}/g).join(" "));

    const cleaned = breakLongTokens(sanitizeForPdf(text));

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(16);
    doc.text(`StudySprint - ${selected} Template`, margin, margin);
    doc.setFontSize(fontSize);

    const lines = doc.splitTextToSize(cleaned, usable);
    let y = margin + 24;

    lines.forEach((ln) => {
      if (y + lineH > pageH - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(ln, margin, y);
      y += lineH;
    });

    const ts = new Date().toISOString().slice(0, 10);
    doc.save(`studysprint-advocacy-${ts}.pdf`);
  }, [text, selected]);

  useEffect(() => {
    onExportReady?.(exportToPDF);
    return () => onExportReady?.(null);
  }, [onExportReady, exportToPDF]);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pt-4 px-5">
      <div className="flex flex-col gap-4">
        <label className="text-md font-medium text-gray-700 text-center">
          Choose a template
        </label>

        <div className="flex flex-col sm:flex-row sm:justify-between flex-wrap items-center gap-3">
          <select
            value={selected}
            onChange={(e) => handleChange(e.target.value)}
            className="border rounded-md w-full sm:w-auto max-w-full px-3 py-2
                 text-base focus:outline-none focus:ring-2 focus:ring-orange-500"
            aria-label="Template selector"
          >
            <option value="A">Template A – Quick Introduction Letter</option>
            <option value="B">Template B – Accommodation Request</option>
            <option value="C">Template C – One-Page “Meet Me” Card</option>
            <option value="D">Template D – Formal Accommodation Email</option>
            <option value="E">
              Template E – Quick “Help Me in Class” Note
            </option>
            <option value="F">Template F – Group Work Self-Advocacy</option>
          </select>

          <button
            onClick={copyToClipboard}
            className="inline-flex items-center justify-center gap-2
                 rounded-md bg-orange-500/80 text-white px-4 py-2
                 text-base sm:text-sm hover:bg-orange-600 transition
                 min-w-[100px]"
            aria-label="Copy template text"
          >
            <ClipboardCopy className="w-4 h-4" />
            Copy
          </button>
        </div>
      </div>

      <ul className="flex flex-wrap gap-2 text-xs text-gray-600">
        {tips.map((t) => (
          <li key={t} className="px-2 py-1 bg-gray-100 rounded">
            {t}
          </li>
        ))}
      </ul>

      <div className="rounded-xl border border-gray-200 shadow-sm bg-white p-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full min-h-[24rem] resize-none leading-6 text-gray-800 outline-none"
          spellCheck={false}
        />
        <div className="mt-2 text-xs text-gray-500">
          Tip: You can edit any text. Replace the bracketed fields and
          underscores.
        </div>
      </div>
    </div>
  );
}
