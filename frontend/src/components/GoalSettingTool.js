import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, Target, ChevronRight, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { jsPDF } from "jspdf";

export function GoalSettingTool({ status, onComplete, onBack }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [goal, setGoal] = useState({
    what: "",
    why: "",
    when: "",
    howMonthly: "",
    howWeekly: "",
    howDaily: "",
    obstacles: "",
    support: "",
  });

  const steps = [
    {
      title: "What is my Semester goal?",
      description: "Be specific about what you want to achieve",
      field: "what",
      placeholder:
        "Example: I want to improve my math grade from C to B this semester",
      type: "input",
    },
    {
      title: "Why is this goal important to you?",
      description: "Understanding your motivation helps you stay committed",
      field: "why",
      placeholder:
        "Example: Math is important for my future career plans, and I want to feel more confident in class",
      type: "textarea",
    },
    {
      title: "When do you want to achieve this?",
      description: "Set a realistic timeline",
      field: "when",
      placeholder: "Example: By the end of this semester (December 2024)",
      type: "input",
    },
    {
      title: "How will you work toward this goal in a monthly action?",
      description: "Break down the specific actions you'll take",
      field: "howMonthly",
      placeholder: "Example: Review notes and practice",
      type: "textarea",
    },
    {
      title: "How will you work toward this goal in a weekly action?",
      description: "Break down the specific actions you'll take",
      field: "howWeekly",
      placeholder: "Do 5 extra problems",
      type: "textarea",
    },
    {
      title: "How will you work toward this goal in a daily action?",
      description: "Break down the specific actions you'll take",
      field: "howDaily",
      placeholder: "15 minutes on drills",
      type: "textarea",
    },
    {
      title: "What obstacles might you face?",
      description: "Thinking ahead helps you prepare for challenges",
      field: "obstacles",
      placeholder:
        "Example: Math homework is time-consuming, I sometimes get frustrated when I don't understand",
      type: "textarea",
    },
    {
      title: "Who can help you achieve this goal?",
      description: "Identify your support system",
      field: "support",
      placeholder:
        "Example: My math teacher for extra help, study group partners, family for encouragement",
      type: "textarea",
    },
  ];

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  const nextStep = () => {
    if (!isLastStep) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (!isFirstStep) setCurrentStep(currentStep - 1);
  };

  const updateGoal = (field, value) => {
    setGoal({ ...goal, [field]: value });
  };

  const exportGoalAsPDF = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 48;
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const usable = pageW - margin * 2;
    const lineH = 18;

    const addSection = (label, value) => {
      if (!value) return;
      if (cursorY + lineH * 2 > pageH - margin) {
        doc.addPage();
        cursorY = margin;
      }
      doc.setFont("Helvetica", "bold");
      doc.text(label, margin, cursorY);
      cursorY += lineH;
      doc.setFont("Helvetica", "normal");
      const wrapped = doc.splitTextToSize(String(value), usable);
      wrapped.forEach((ln) => {
        if (cursorY + lineH > pageH - margin) {
          doc.addPage();
          cursorY = margin;
        }
        doc.text(ln, margin, cursorY);
        cursorY += lineH;
      });
      cursorY += 8;
      doc.setDrawColor(220);
      doc.line(margin, cursorY, pageW - margin, cursorY);
      cursorY += 14;
    };

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Goal Setting Summary", margin, margin);
    doc.setFontSize(12);

    let cursorY = margin + 26;

    addSection("What", goal.what);
    addSection("Why", goal.why);
    addSection("When", goal.when);
    addSection("Monthly Actions", goal.howMonthly);
    addSection("Weekly Actions", goal.howWeekly);
    addSection("Daily Actions", goal.howDaily);
    addSection("Obstacles", goal.obstacles);
    addSection("Support", goal.support);

    const ts = new Date().toISOString().slice(0, 10);
    doc.save(`goal-summary-${ts}.pdf`);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Package
        </Button>

        <div className="text-center space-y-2">
          <div className="flex flex-col items-center justify-center space-x-2 space-y-2">
            <img
              src="/goal.svg"
              alt="Goal Setting"
              className="w-90 h-auto px-4"
            />
            <h1>Goal Setting Wizard</h1>
          </div>
          <p className="text-muted-foreground">
            Let&#39;s create a clear, achievable goal together
          </p>
        </div>

        <div className="flex justify-center space-x-2 mb-6">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                index <= currentStep ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              Step {currentStep + 1} of {steps.length}
            </CardTitle>
            <CardTitle className="text-xl">{currentStepData.title}</CardTitle>
            <CardDescription>{currentStepData.description}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <Label htmlFor="goal-input">{currentStepData.title}</Label>

            {currentStepData.type === "input" ? (
              <Input
                id="goal-input"
                value={goal[currentStepData.field]}
                onChange={(e) =>
                  updateGoal(currentStepData.field, e.target.value)
                }
                placeholder={currentStepData.placeholder}
              />
            ) : (
              <Textarea
                id="goal-input"
                value={goal[currentStepData.field]}
                onChange={(e) =>
                  updateGoal(currentStepData.field, e.target.value)
                }
                placeholder={currentStepData.placeholder}
                className="min-h-[120px]"
              />
            )}

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={isFirstStep}
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              {isLastStep ? (
                <Button disabled>Export your goal now!</Button>
              ) : (
                <Button onClick={nextStep}>
                  Next
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {currentStep > 0 && (
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle>Your Goal So Far</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {goal.what && (
                <p>
                  <strong>What:</strong> {goal.what}
                </p>
              )}
              {goal.why && (
                <p>
                  <strong>Why:</strong> {goal.why}
                </p>
              )}
              {goal.when && (
                <p>
                  <strong>When:</strong> {goal.when}
                </p>
              )}
              {goal.howMonthly && (
                <p>
                  <strong>How (Monthly):</strong> {goal.howMonthly}
                </p>
              )}
              {goal.howWeekly && (
                <p>
                  <strong>How (Weekly):</strong> {goal.howWeekly}
                </p>
              )}
              {goal.howDaily && (
                <p>
                  <strong>How (Daily):</strong> {goal.howDaily}
                </p>
              )}
              {goal.obstacles && (
                <p>
                  <strong>Obstacles:</strong> {goal.obstacles}
                </p>
              )}
              {goal.support && (
                <p>
                  <strong>Support:</strong> {goal.support}
                </p>
              )}
            </CardContent>
          </Card>
        )}
        <div className="mt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={exportGoalAsPDF}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg
                       bg-orange-500 text-white hover:bg-orange-600 transition"
          >
            Export as PDF
          </button>

          <button
            onClick={onComplete}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg
                       bg-gray-500/70 text-white hover:bg-gray-700 transition disabled:opacity-50 disabled:pointer-events-none"
            disabled={status === "Finished"}
          >
            Task Completed!
          </button>
        </div>
      </div>
    </div>
  );
}
