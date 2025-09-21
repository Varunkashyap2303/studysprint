"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// 使用 CDN worker（也可改成本機檔案路徑）
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function PDFPaneClient({ url }) {
  const [numPages, setNumPages] = useState(null);
  const [page, setPage] = useState(1);
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(720);

  // 自動依容器寬度縮放
  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(() => {
      setWidth(Math.max(320, wrapRef.current.clientWidth - 24));
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  if (!url) {
    return (
      <div className="h-[560px] md:h-[640px] rounded-2xl border border-gray-200 bg-gray-100/70 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-5xl mb-2">📄</div>
          <div className="font-medium">No document uploaded</div>
          <div className="text-sm text-gray-500">Focus on your tasks</div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <div className="text-sm text-gray-600">
          Page {page} {numPages ? `/ ${numPages}` : ""}
        </div>
        <div className="flex gap-2">
          <button
            className="px-2 py-1 text-sm rounded border"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            Prev
          </button>
          <button
            className="px-2 py-1 text-sm rounded border"
            onClick={() => setPage((p) => Math.min(numPages || p, p + 1))}
            disabled={!numPages || page >= numPages}
          >
            Next
          </button>
        </div>
      </div>

      <div ref={wrapRef} className="max-h-[72vh] overflow-auto p-3">
        <Document
          file={url}
          onLoadSuccess={({ numPages }) => {
            setNumPages(numPages);
            setPage(1);
          }}
          loading={
            <div className="py-16 text-center text-gray-500">Loading PDF…</div>
          }
          error={
            <div className="py-16 text-center text-red-600">
              Failed to load PDF
            </div>
          }
        >
          <Page
            pageNumber={page}
            width={width}
            renderAnnotationLayer
            renderTextLayer
          />
        </Document>
      </div>
    </div>
  );
}
