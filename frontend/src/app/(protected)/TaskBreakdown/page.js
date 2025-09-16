"use client";

import { useState } from "react";

import {
  Target,
  Edit3,
  Trash2,
  Plus,
  Link as LinkIcon,
  Timer,
  Play,
  Award,
  Lightbulb,
  ArrowRight,
  CheckCircle2,
  GripVertical,
} from "lucide-react";
import { DropzoneSection } from "@/components/ui/file-upload/Dropzone";

const defaultSteps = [
  {
    id: "1",
    title: "Research",
    description: "Gather information and sources for your topic",
    isCompleted: false,
  },
  {
    id: "2",
    title: "Outline",
    description: "Create a structured plan with main points",
    isCompleted: false,
  },
  {
    id: "3",
    title: "Draft",
    description: "Write your first version without worrying about perfection",
    isCompleted: false,
  },
  {
    id: "4",
    title: "Review & Edit",
    description: "Polish your work and check for improvements",
    isCompleted: false,
  },
];

const timerOptions = [
  { value: 5, label: "5 min", description: "Quick focus burst" },
  { value: 10, label: "10 min", description: "Balanced session" },
  { value: 15, label: "15 min", description: "Deep focus time" },
];

const handleUploaded = async ({ key, file }) => {
  // TODO: Send file info to backend to create task
  // await fetch("/api/tasks", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ key, fileName: file.name }),
  // });
  console.log("File uploaded with key:", key);
};

export default function TaskBreakdownPage({ onNavigateToStudy }) {
  const [taskType, setTaskType] = useState("essay");
  const [steps, setSteps] = useState(defaultSteps);
  const [selectedTimer, setSelectedTimer] = useState(10);
  const [editingStep, setEditingStep] = useState(null);
  const [streakCount, setStreakCount] = useState(3);

  const handleEditStep = (stepId, newTitle, newDescription) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? { ...step, title: newTitle, description: newDescription }
          : step
      )
    );
    setEditingStep(null);
  };

  const handleDeleteStep = (stepId) => {
    setSteps((prev) => prev.filter((step) => step.id !== stepId));
  };

  const handleAddStep = () => {
    const newStep = {
      id: Date.now().toString(),
      title: "New Step",
      description: "Describe what needs to be done",
      isCompleted: false,
    };
    setSteps((prev) => [...prev, newStep]);
  };

  const handleMergeSteps = (stepId) => {
    const stepIndex = steps.findIndex((step) => step.id === stepId);
    if (stepIndex > 0) {
      const currentStep = steps[stepIndex];
      const previousStep = steps[stepIndex - 1];
      const mergedStep = {
        ...previousStep,
        title: `${previousStep.title} + ${currentStep.title}`,
        description: `${previousStep.description} and ${currentStep.description}`,
      };

      setSteps((prev) => [
        ...prev.slice(0, stepIndex - 1),
        mergedStep,
        ...prev.slice(stepIndex + 1),
      ]);
    }
  };

  const handleStartSprint = () => {
    if (typeof onNavigateToStudy === "function") {
      onNavigateToStudy(steps, selectedTimer);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative py-16 px-4 overflow-hidden bg-white">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-orange-50 opacity-30" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-blue-50 opacity-20" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-lg mb-8 border border-gray-100">
            <Target
              className="h-8 w-8"
              style={{ color: "var(--orange-500)" }}
            />
          </div>

          <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-6 tracking-tight">
            Break Down Your Task
          </h1>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Let&apos;s split your work into smaller steps you can manage. Each
            step brings you closer to success.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative py-16 px-4">
        <div className="relative max-w-5xl mx-auto z-10">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
            <DropzoneSection onUploaded={handleUploaded} />
          </div>
          {/* Task Breakdown Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Your Task Steps
                </h2>
                <p className="text-gray-600">
                  Customize these steps to match your assignment
                </p>
              </div>

              {/* Mastery Progress */}
              <div className="flex items-center space-x-3 bg-green-50 px-4 py-2 rounded-xl">
                <Award className="h-5 w-5 text-green-600" />
                <div className="text-center">
                  <div className="font-semibold text-green-800">
                    {streakCount}
                  </div>
                  <div className="text-xs text-green-600">Day Streak</div>
                </div>
              </div>
            </div>

            {/* Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-sm transition-all duration-200"
                >
                  {/* Step Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-100">
                        <span className="text-sm font-semibold text-orange-700">
                          {index + 1}
                        </span>
                      </div>
                      <GripVertical className="h-4 w-4 text-gray-400 cursor-move" />
                    </div>

                    {/* Step Actions */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setEditingStep(step.id)}
                        className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {index > 0 && (
                        <button
                          onClick={() => handleMergeSteps(step.id)}
                          className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <LinkIcon className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteStep(step.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Step Content */}
                  {editingStep === step.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        defaultValue={step.title}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        onBlur={(e) =>
                          handleEditStep(
                            step.id,
                            e.target.value,
                            step.description
                          )
                        }
                      />
                      <textarea
                        defaultValue={step.description}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                        rows={2}
                        onBlur={(e) =>
                          handleEditStep(step.id, step.title, e.target.value)
                        }
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <h3 className="font-semibold text-gray-900">
                        {step.title}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  )}

                  {/* Completion Status */}
                  <div className="mt-4 flex items-center justify-between">
                    <button
                      onClick={() =>
                        setSteps((prev) =>
                          prev.map((s) =>
                            s.id === step.id
                              ? { ...s, isCompleted: !s.isCompleted }
                              : s
                          )
                        )
                      }
                      className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        step.isCompleted
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>
                        {step.isCompleted ? "Completed" : "Mark Done"}
                      </span>
                    </button>

                    <div className="text-xs text-gray-400">
                      Step {index + 1} of {steps.length}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Step Button */}
            <button
              onClick={handleAddStep}
              className="w-full border-2 border-dashed border-gray-200 rounded-xl p-6 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 flex items-center justify-center space-x-2 text-gray-500 hover:text-orange-600"
            >
              <Plus className="h-5 w-5" />
              <span>Add New Step</span>
            </button>
          </div>

          {/* Sprint Mode Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Choose Your Sprint Time
              </h2>
              <p className="text-gray-600">
                Short focus bursts help you stay concentrated and motivated
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {timerOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSelectedTimer(option.value)}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                    selectedTimer === option.value
                      ? "border-orange-500 bg-orange-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-center mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        selectedTimer === option.value
                          ? "bg-orange-100"
                          : "bg-gray-100"
                      }`}
                    >
                      <Timer
                        className={`h-6 w-6 ${
                          selectedTimer === option.value
                            ? "text-orange-600"
                            : "text-gray-600"
                        }`}
                      />
                    </div>
                  </div>
                  <div className="text-center">
                    <div
                      className={`text-xl font-semibold mb-1 ${
                        selectedTimer === option.value
                          ? "text-orange-900"
                          : "text-gray-900"
                      }`}
                    >
                      {option.label}
                    </div>
                    <div
                      className={`text-sm ${
                        selectedTimer === option.value
                          ? "text-orange-600"
                          : "text-gray-500"
                      }`}
                    >
                      {option.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Contextual Suggestions */}
          <div className="bg-blue-50 rounded-2xl p-6 mb-8 border border-blue-100">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Lightbulb className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">
                  💡 Pro Tip for Essays
                </h3>
                <p className="text-blue-700 leading-relaxed">
                  Since you&apos;re working on an essay, don&apos;t forget to
                  plan your introduction and conclusion! Start with a strong
                  hook and end with a memorable takeaway.
                </p>
              </div>
            </div>
          </div>

          {/* Start Sprint CTA */}
          <div className="text-center">
            <button
              onClick={handleStartSprint}
              className="inline-flex items-center space-x-3 px-8 py-4 rounded-xl font-semibold text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
              style={{ backgroundColor: "var(--orange-500)" }}
            >
              <Play className="h-5 w-5" />
              <span>Start {selectedTimer} Minute Sprint</span>
              <ArrowRight className="h-5 w-5" />
            </button>

            <p className="text-sm text-gray-500 mt-4">
              You have {steps.length} steps ready •{" "}
              {steps.filter((s) => s.isCompleted).length} completed
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
