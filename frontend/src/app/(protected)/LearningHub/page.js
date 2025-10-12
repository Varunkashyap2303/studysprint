"use client";

import { useState, useRef, useCallback } from "react";
import {
  BookOpen,
  TrendingUp,
  Clock,
  Flame,
  Target,
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Brain,
  Layers,
  ArrowRight,
  ArrowLeft,
  Info,
  Shuffle,
  RotateCcw,
  Save,
  Play,
} from "lucide-react";
import { toast } from "sonner";

export default function LearningHub() {
  const [activeTab, setActiveTab] = useState("dashboard"); // 'dashboard' | 'upload'
  const [currentStep, setCurrentStep] = useState(1); // 1 | 2 | 3
  const [uploadedFile, setUploadedFile] = useState(null); // { name, size, file } | null
  const [quizType, setQuizType] = useState(null); // 'flashcards' | 'mcq' | null
  const [questionCount, setQuestionCount] = useState(10); // 5 | 10 | 15
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  const [mcqQuestions, setMCQQuestions] = useState([]);
  const [selectedFlashcard, setSelectedFlashcard] = useState(0);

  const fileInputRef = useRef(null);

  // Mock dashboard data
  const dashboardData = {
    quizzesThisWeek: 7,
    averageScore: 82,
    totalStudyTime: "05:40",
    dayStreak: 5,
    quizMastery: 68,
    flashcardPractice: 45,
    lastUpdated: "3m ago",
  };

  // --- File validation ---
  const validateFile = (file) => {
    const maxSize = 25 * 1024 * 1024; // 25 MB
    if (!file.type.includes("pdf"))
      return "Only PDF files are allowed. Please choose a .pdf.";
    if (file.size > maxSize)
      return "This file is too large. Max size is 25 MB.";
    return "";
  };

  // 取得預簽名網址，然後把檔案 PUT 上去
  async function uploadToS3(file) {
    // 1) 向後端要 pre-signed URL
    const presignRes = await fetch("/api/s3-IL-upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type || "application/pdf",
      }),
    });

    if (!presignRes.ok) {
      throw new Error("Failed to get upload URL");
    }
    const { url, key } = await presignRes.json();

    // 2) 直接 PUT 到 S3（注意 Content-Type）
    const putRes = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": file.type || "application/pdf" },
      body: file,
    });

    if (!putRes.ok) {
      throw new Error("Upload to S3 failed");
    }

    // 3) 回傳 S3 物件位址（之後可存 DB / 顯示用）
    const publicUrl = `https://${
      process.env.NEXT_PUBLIC_S3_PUBLIC_BASE_IL ??
      `${process.env.S3_BUCKET_IL || ""}.s3.${
        process.env.AWS_REGION || ""
      }.amazonaws.com`
    }/${key}`;
    // 若你沒有設定 NEXT_PUBLIC_*，也可以直接手動組：
    // const publicUrl = `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
    console.log(publicUrl);
    return { key, publicUrl };
  }

  // 取代你原本的 handleFileSelect
  const handleFileSelect = async (file) => {
    const error = validateFile(file);
    if (error) {
      setFileError(error);
      setUploadedFile(null);
      return;
    }

    setFileError("");
    setUploadedFile({ name: file.name, size: file.size, file });

    try {
      // 上傳
      const { publicUrl } = await uploadToS3(file);

      // ✅ 上傳成功：把這個連結存起來或直接用來預覽
      // 如果你要用右側 iframe 直接看 PDF：
      // setActiveTab("dashboard"); // 或保持在 upload
      // setCurrentStep(2); // 看你的流程
      // 你有另一個頁面是用 pdfUrl 顯示 PDF 的話：
      // setPdfUrl(publicUrl);

      toast.success("Upload complete");
    } catch (e) {
      console.error(e);
      setFileError("Upload failed. Please try again.");
      toast.error("Upload failed");
    }
  };

  // --- DnD handlers ---
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  }, []);

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const removeFile = () => {
    setUploadedFile(null);
    setFileError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  // --- Generators ---
  const generateFlashcards = (count) => {
    const list = Array.from({ length: count }, (_, i) => ({
      id: `fc-${i}`,
      term: `Term ${i + 1}`,
      definition: `Definition for term ${
        i + 1
      }. This is a sample definition that would be extracted from your PDF.`,
    }));
    setFlashcards(list);
  };

  const generateMCQQuestions = (count) => {
    const list = Array.from({ length: count }, (_, i) => ({
      id: `mcq-${i}`,
      question: `Question ${
        i + 1
      }: What is the main concept discussed in section ${i + 1}?`,
      options: [
        `Option A for question ${i + 1}`,
        `Option B for question ${i + 1}`,
        `Option C for question ${i + 1}`,
        `Option D for question ${i + 1}`,
      ],
      correctAnswer: 0,
    }));
    setMCQQuestions(list);
  };

  // --- Wizard nav ---
  const handleNextStep = () => {
    if (currentStep === 1 && uploadedFile) {
      setCurrentStep(2);
    } else if (currentStep === 2 && quizType) {
      if (quizType === "flashcards") generateFlashcards(questionCount);
      else generateMCQQuestions(questionCount);
      setCurrentStep(3);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const resetWizard = () => {
    setCurrentStep(1);
    setUploadedFile(null);
    setQuizType(null);
    setQuestionCount(10);
    setFileError("");
    setFlashcards([]);
    setMCQQuestions([]);
  };

  // --- Views ---
  const renderDashboard = () => (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Quizzes this week */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
              <Brain className="h-6 w-6 text-orange-500" />
            </div>
            <button
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Average of last 7 days"
              aria-label="Average of last 7 days"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-semibold text-gray-900">
              {dashboardData.quizzesThisWeek}
            </div>
            <div className="text-sm text-gray-600">Quizzes this week</div>
            <div className="text-xs text-gray-400 mt-2">
              Updated {dashboardData.lastUpdated}
            </div>
          </div>
        </div>

        {/* Average quiz score */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <Target className="h-6 w-6 text-blue-500" />
            </div>
            <button
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Average of last 7 days"
              aria-label="Average of last 7 days"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-semibold text-gray-900">
              {dashboardData.averageScore}%
            </div>
            <div className="text-sm text-gray-600">Average quiz score</div>
            <div className="text-xs text-gray-400 mt-2">
              Updated {dashboardData.lastUpdated}
            </div>
          </div>
        </div>

        {/* Total study time */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center">
              <Clock className="h-6 w-6 text-teal-500" />
            </div>
            <button
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Total time this week"
              aria-label="Total time this week"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-semibold text-gray-900">
              {dashboardData.totalStudyTime}
            </div>
            <div className="text-sm text-gray-600">Total study time</div>
            <div className="text-xs text-gray-400 mt-2">
              Updated {dashboardData.lastUpdated}
            </div>
          </div>
        </div>

        {/* Day Streak */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 group hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
              <Flame className="h-6 w-6 text-orange-500" />
            </div>
            <button
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Consecutive days of study"
              aria-label="Consecutive days of study"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-semibold text-gray-900">
              {dashboardData.dayStreak}
            </div>
            <div className="text-sm text-gray-600">Day Streak</div>
            <div className="text-xs text-gray-400 mt-2">
              Updated {dashboardData.lastUpdated}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quiz Mastery */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Quiz Mastery</h3>
                <p className="text-xs text-gray-500">Overall quiz completion</p>
              </div>
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {dashboardData.quizMastery}%
            </div>
          </div>
          <div className="space-y-2">
            <div
              className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={dashboardData.quizMastery}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Quiz mastery ${dashboardData.quizMastery}%`}
            >
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full transition-all duration-500"
                style={{ width: `${dashboardData.quizMastery}%` }}
              />
            </div>
            <div className="text-xs text-gray-400">
              Updated {dashboardData.lastUpdated}
            </div>
          </div>
        </div>

        {/* Flashcard Practice */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Layers className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Flashcard Practice
                </h3>
                <p className="text-xs text-gray-500">Flashcard completion</p>
              </div>
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {dashboardData.flashcardPractice}%
            </div>
          </div>
          <div className="space-y-2">
            <div
              className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={dashboardData.flashcardPractice}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Flashcard practice ${dashboardData.flashcardPractice}%`}
            >
              <div
                className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500"
                style={{ width: `${dashboardData.flashcardPractice}%` }}
              />
            </div>
            <div className="text-xs text-gray-400">
              Updated {dashboardData.lastUpdated}
            </div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {dashboardData.quizzesThisWeek === 0 && (
        <div className="bg-gray-50 rounded-xl p-12 text-center">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <BookOpen className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No activity yet</h3>
          <p className="text-gray-600 mb-6">
            Start by uploading a PDF to create quizzes and flashcards.
          </p>
          <button
            onClick={() => setActiveTab("upload")}
            className="inline-flex items-center px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors duration-200"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Your First PDF
          </button>
        </div>
      )}
    </div>
  );

  const renderUploadWizard = () => (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="flex items-center justify-center space-x-4">
        <div className="flex items-center">
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors duration-200 ${
              currentStep >= 1
                ? "bg-orange-500 text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            {currentStep > 1 ? <CheckCircle2 className="h-5 w-5" /> : "1"}
          </div>
          <span className="ml-2 text-sm font-medium text-gray-700">
            Upload File
          </span>
        </div>

        <div
          className={`w-16 h-0.5 transition-colors duration-200 ${
            currentStep >= 2 ? "bg-orange-500" : "bg-gray-200"
          }`}
        />

        <div className="flex items-center">
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors duration-200 ${
              currentStep >= 2
                ? "bg-orange-500 text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            {currentStep > 2 ? <CheckCircle2 className="h-5 w-5" /> : "2"}
          </div>
          <span className="ml-2 text-sm font-medium text-gray-700">
            Choose Type
          </span>
        </div>

        <div
          className={`w-16 h-0.5 transition-colors duration-200 ${
            currentStep >= 3 ? "bg-orange-500" : "bg-gray-200"
          }`}
        />

        <div className="flex items-center">
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors duration-200 ${
              currentStep >= 3
                ? "bg-orange-500 text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            3
          </div>
          <span className="ml-2 text-sm font-medium text-gray-700">
            Prepare Tasks
          </span>
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Upload File
              </h2>
              <p className="text-gray-600">
                Choose a PDF file to create your quiz or flashcards
              </p>
            </div>

            {/* DnD Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? "border-orange-400 bg-orange-50"
                  : fileError
                  ? "border-red-300 bg-red-50"
                  : "border-gray-300 bg-gray-50 hover:border-orange-400 hover:bg-orange-50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileInputChange}
                className="hidden"
                aria-label="Upload PDF file"
              />

              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center">
                    <Upload
                      className={`h-8 w-8 ${
                        fileError ? "text-red-500" : "text-orange-500"
                      }`}
                    />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 mb-1">
                    Drag files here or click to select
                  </p>
                  <p className="text-sm text-gray-500">Each file ≤ 25 MB</p>
                </div>
              </div>
            </div>

            {/* File Error */}
            {fileError && (
              <div
                className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-xl"
                role="alert"
                aria-live="polite"
              >
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-800">
                    {fileError}
                  </p>
                </div>
              </div>
            )}

            {/* Uploaded File */}
            {uploadedFile && (
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center">
                    <FileText className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {uploadedFile.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(uploadedFile.size)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile();
                  }}
                  className="p-2 hover:bg-white rounded-lg transition-colors duration-200"
                  aria-label="Remove file"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            )}

            {/* Next */}
            <div className="flex justify-end pt-4">
              <button
                onClick={handleNextStep}
                disabled={!uploadedFile}
                className={`inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  uploadedFile
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Choose quiz type & length
              </h2>
              <p className="text-gray-600">
                Select how you want to study from this material
              </p>
            </div>

            {/* Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => setQuizType("flashcards")}
                className={`p-6 rounded-xl border-2 text-left transition-all duration-200 ${
                  quizType === "flashcards"
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 bg-white hover:border-orange-300"
                }`}
                aria-pressed={quizType === "flashcards"}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
                    <Layers className="h-6 w-6 text-orange-500" />
                  </div>
                  {quizType === "flashcards" && (
                    <CheckCircle2 className="h-6 w-6 text-orange-500" />
                  )}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Flashcards</h3>
                <p className="text-sm text-gray-600">
                  Interactive cards with terms and definitions
                </p>
              </button>

              <button
                onClick={() => setQuizType("mcq")}
                className={`p-6 rounded-xl border-2 text-left transition-all duration-200 ${
                  quizType === "mcq"
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 bg-white hover:border-orange-300"
                }`}
                aria-pressed={quizType === "mcq"}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
                    <Brain className="h-6 w-6 text-orange-500" />
                  </div>
                  {quizType === "mcq" && (
                    <CheckCircle2 className="h-6 w-6 text-orange-500" />
                  )}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Multiple Choice Quiz
                </h3>
                <p className="text-sm text-gray-600">
                  Test your knowledge with MCQ questions
                </p>
              </button>
            </div>

            {/* Count */}
            {quizType && (
              <div className="space-y-3">
                <label className="block font-medium text-gray-900">
                  Number of questions
                </label>
                <div className="inline-flex bg-gray-100 rounded-xl p-1">
                  {[5, 10, 15].map((count) => (
                    <button
                      key={count}
                      onClick={() => setQuestionCount(count)}
                      className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                        questionCount === count
                          ? "bg-white text-gray-900 shadow-sm"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                      aria-pressed={questionCount === count}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Nav */}
            <div className="flex justify-between pt-4">
              <button
                onClick={handlePrevStep}
                className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </button>
              <button
                onClick={handleNextStep}
                disabled={!quizType}
                className={`inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  quizType
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && quizType === "flashcards" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Review Flashcards
                </h2>
                <p className="text-gray-600">
                  {flashcards.length} flashcards ready
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => generateFlashcards(questionCount)}
                  className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Regenerate
                </button>
                <button className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200">
                  <Shuffle className="h-4 w-4 mr-2" />
                  Shuffle
                </button>
              </div>
            </div>

            {/* Two Column */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left list */}
              <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {flashcards.map((card, index) => (
                  <button
                    key={card.id}
                    onClick={() => setSelectedFlashcard(index)}
                    className={`w-full text-left p-4 rounded-lg border transition-all duration-200 ${
                      selectedFlashcard === index
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-medium text-gray-900">
                        {card.term}
                      </span>
                      <span className="text-xs text-gray-500">
                        #{index + 1}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Right preview */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-8 flex items-center justify-center min-h-80">
                <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm">
                  <div className="text-center space-y-6">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                        Front
                      </p>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {flashcards[selectedFlashcard]?.term}
                      </h3>
                    </div>
                    <div className="border-t border-gray-200 pt-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                        Back
                      </p>
                      <p className="text-gray-700">
                        {flashcards[selectedFlashcard]?.definition}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between pt-4 border-t border-gray-100">
              <button
                onClick={handlePrevStep}
                className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </button>
              <div className="flex space-x-3">
                <button
                  onClick={() => toast.success("Flashcards saved to library!")}
                  className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save to Library
                </button>
                <button
                  onClick={() => toast.success("Starting flashcard practice!")}
                  className="inline-flex items-center px-6 py-3 rounded-xl font-semibold bg-orange-500 hover:bg-orange-600 text-white transition-colors duration-200"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start Practice
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && quizType === "mcq" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Review Questions
                </h2>
                <p className="text-gray-600">
                  {mcqQuestions.length} questions ready
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => generateMCQQuestions(questionCount)}
                  className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Regenerate
                </button>
                <button className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200">
                  <Shuffle className="h-4 w-4 mr-2" />
                  Shuffle options
                </button>
              </div>
            </div>

            {/* List */}
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {mcqQuestions.map((q, qIndex) => (
                <div
                  key={q.id}
                  className="bg-white rounded-lg border border-gray-200 p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-medium text-gray-900 flex-1">
                      {q.question}
                    </h3>
                    <span className="text-xs text-gray-500 ml-2">
                      #{qIndex + 1}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {q.options.map((opt, oIndex) => {
                      const isCorrect = oIndex === q.correctAnswer;
                      return (
                        <div
                          key={oIndex}
                          className={`p-3 rounded-lg border transition-colors duration-200 ${
                            isCorrect
                              ? "border-green-300 bg-green-50"
                              : "border-gray-200 bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                                isCorrect
                                  ? "bg-green-500 text-white"
                                  : "bg-white border border-gray-300 text-gray-600"
                              }`}
                            >
                              {String.fromCharCode(65 + oIndex)}
                            </div>
                            <span className="text-sm text-gray-700">{opt}</span>
                            {isCorrect && (
                              <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex justify-between pt-4 border-t border-gray-100">
              <button
                onClick={handlePrevStep}
                className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </button>
              <div className="flex space-x-3">
                <button
                  onClick={() => toast.success("Quiz saved to library!")}
                  className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save to Library
                </button>
                <button
                  onClick={() => toast.success("Starting quiz!")}
                  className="inline-flex items-center px-6 py-3 rounded-xl font-semibold bg-orange-500 hover:bg-orange-600 text-white transition-colors duration-200"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start Quiz
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // --- Layout ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                  Notes & Learning Hub
                </h1>
                <p className="text-sm text-gray-600">
                  Track progress and build quizzes from your PDFs.
                </p>
              </div>
            </div>
            {/* <button
              onClick={onNavigateHome}
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              Back to Home
            </button> */}
          </div>

          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                resetWizard();
              }}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === "dashboard"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              aria-pressed={activeTab === "dashboard"}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("upload")}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === "upload"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              aria-pressed={activeTab === "upload"}
            >
              Upload
            </button>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === "dashboard" ? renderDashboard() : renderUploadWizard()}
      </div>
    </div>
  );
}
