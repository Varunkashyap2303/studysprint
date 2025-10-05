import { ExternalLink } from "lucide-react";

export default function PDFPaneIframe({ url }) {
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
    <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-sm underline text-blue-600 flex ml-auto pl-2 py-1"
        >
          <ExternalLink className="text-black" />
        </a>
      </div>
      <iframe
        title="PDF Preview"
        src={url}
        className="w-full"
        style={{ height: "72vh" }}
      />
    </div>
  );
}
