import AdvocacyComposer from "./AdvocacyTemplate";
import { Button } from "./ui/button";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, FileEdit } from "lucide-react";

export function SelfAdvocacyTool({ status, onComplete, onBack }) {
  const [exportFn, setExportFn] = useState(null);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6 ">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Package
        </Button>

        <div className="text-center space-y-2">
          <div className="flex flex-col items-center justify-center space-x-2 space-y-4">
            <img
              src="/selfAdvocacy.svg"
              alt="Self Advocacy"
              className="w-100 h-auto px-4"
            />
            <h1>Self-Advocacy Letter Templates</h1>
          </div>
          <p className="text-muted-foreground">
            Create personalized letters to communicate your needs and strengths
          </p>
        </div>

        <AdvocacyComposer onExportReady={(fn) => setExportFn(() => fn)} />
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => exportFn?.()}
            disabled={!exportFn}
            className="inline-flex items-center justify-center px-5 py-2.5
                     rounded-lg bg-orange-500 text-white hover:bg-orange-500/80 transition"
          >
            Export as PDF
          </button>

          <button
            onClick={onComplete}
            disabled={status === "Finished"}
            className="inline-flex items-center justify-center px-5 py-2.5
                     rounded-lg bg-gray-800/50 text-white hover:bg-gray-800/30  disabled:bg-gray-900/20 transition"
          >
            Task Completed!
          </button>
        </div>
      </div>
    </div>
  );
}
