import AdvocacyComposer from "./AdvocacyTemplate";
import { Button } from "@ui/button";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  CheckCircle,
  Shield
} from "lucide-react";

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
               rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition"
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
        {/* Trust Section */}
          <section className="py-16 px-6 max-w-4xl mx-auto text-center">
            <div className="bg-white rounded-3xl shadow-lg p-12 border border-gray-100">
              <div className="w-20 h-20 mx-auto mb-8 bg-green-100 rounded-full flex items-center justify-center">
                <Shield className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Your Privacy is Safe
              </h3>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                No data shared with schools or parents without your consent. This is
                your safe space to learn and grow at your own pace.
              </p>
              <div className="inline-flex items-center gap-3 bg-green-50 px-6 py-3 rounded-full">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-green-800">
                  Student-Friendly & Private
                </span>
              </div>
            </div>
          </section>
      </div>
    </div>
  );
}
