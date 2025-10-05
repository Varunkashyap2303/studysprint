// export const runtime = "nodejs";

// import { NextResponse } from "next/server";
// import { createRequire } from "node:module";
// const r = createRequire(import.meta.url);

// export async function GET() {
//   const diag = {
//     node: process.versions.node,
//     platform: process.platform,
//     runtime: "nodejs",
//     deps: {},
//   };

//   try { diag.deps["pdf-parse"] = r("pdf-parse/package.json").version; }
//   catch (e) { diag.deps["pdf-parse"] = "NOT_RESOLVED: " + String(e); }

//   try { diag.deps["pdfjs-dist"] = r("pdfjs-dist/package.json").version; }
//   catch (e) { diag.deps["pdfjs-dist"] = "NOT_RESOLVED: " + String(e); }

//   // Which pdfjs builds exist?
//   const paths = {};
//   for (const p of [
//     "pdfjs-dist/legacy/build/pdf.mjs",
//     "pdfjs-dist/build/pdf.mjs",
//     "pdfjs-dist/legacy/build/pdf.js",
//   ]) {
//     try { paths[p] = r.resolve(p); } catch { paths[p] = "NOPE"; }
//   }
//   diag.pdfjs_paths = paths;

//   return NextResponse.json(diag);
// }
