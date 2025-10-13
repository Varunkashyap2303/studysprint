"use client";

import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Flag,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { QuizProgress } from "./QuizProgress";
import { OptionRow } from "./OptionRow";
import { QuizResults } from "./QuizResults";

export function MCQQuizPlayer({ title, subtitle, questions, onExit }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answeredQuestions, setAnsweredQuestions] = useState(new Map());
  const [showFeedback, setShowFeedback] = useState(false);
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [showExitModal, setShowExitModal] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [validationError, setValidationError] = useState("");
  // const [answers, setAnswers] = useState([]);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  // timer: stop when quizCompleted is true
  const intervalRef = useRef(null);

  useEffect(() => {
    // clear any running interval before (re)starting
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!quizCompleted) {
      // start timer only when quiz is not completed
      intervalRef.current = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }

    // cleanup on unmount or when quizCompleted changes
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [quizCompleted]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (showFeedback || quizCompleted) return;

      if (["1", "2", "3", "4"].includes(e.key)) {
        const index = parseInt(e.key, 10) - 1;
        if (index < currentQuestion.options.length) {
          setSelectedAnswer(index);
          setValidationError("");
        }
      }

      if (e.key === "Escape") setShowExitModal(true);
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentQuestion, showFeedback, quizCompleted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleNext = () => {
    if (selectedAnswer === null) {
      setValidationError("Choose an option to continue.");
      return;
    }

    const newAnswered = new Map(answeredQuestions);
    newAnswered.set(currentQuestionIndex, selectedAnswer);
    setAnsweredQuestions(newAnswered);

    setShowFeedback(true);

    setTimeout(() => {
      setShowFeedback(false);
      if (isLastQuestion) setQuizCompleted(true);
      else {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedAnswer(null);
        setValidationError("");
      }
    }, 2000);
  };

  const handleSkip = () => {
    if (isLastQuestion) {
      setQuizCompleted(true); // end the quiz
      setSelectedAnswer(null); // optional: clear selection
      setValidationError("");
      setShowFeedback(false);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setValidationError("");
      setShowFeedback(false);
    }
  };

  const toggleFlag = () => {
    const next = new Set(flaggedQuestions);
    if (next.has(currentQuestionIndex)) next.delete(currentQuestionIndex);
    else next.add(currentQuestionIndex);
    setFlaggedQuestions(next);
  };

  const handleRetry = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setAnsweredQuestions(new Map());
    setShowFeedback(false);
    setFlaggedQuestions(new Set());
    setTimeElapsed(0);
    setQuizCompleted(false);
    setValidationError("");
  };
  // const getCorrectCount = () => {
  //   if (answers && answers.length) {
  //     return answers.filter((a) => a && a.isCorrect).length;
  //   }
  //   return 0;
  // };

  // const finishQuiz = () => {
  //   // mark completed first (this also stops the timer effect)
  //   setQuizCompleted(true);

  //   // compute stats
  //   const correctCount = getCorrectCount();
  //   const totalQuestions = questions.length;

  //   // notify parent (durationSec uses the current state value)
  //   onComplete?.({
  //     mode: "mcq",
  //     durationSec: timeElapsed,
  //     totalQuestions,
  //     correctCount,
  //   });
  // };

  const calculateScore = () => {
    let correct = 0;
    answeredQuestions.forEach((answer, questionIndex) => {
      if (answer === questions[questionIndex].correctAnswer) correct++;
    });
    return correct;
  };

  if (quizCompleted) {
    const score = calculateScore();
    const totalAnswered = answeredQuestions.size;
    return (
      <QuizResults
        mode="mcq"
        score={score}
        total={questions.length}
        totalAnswered={totalAnswered}
        timeElapsed={timeElapsed}
        onRetryIncorrect={handleRetry}
        onRetryAll={handleRetry}
        onExit={onExit}
      />
    );
  }

  // Exit confirmation modal
  if (showExitModal) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-xl">
          <h3 className="text-xl font-semibold text-gray-900 mb-3">
            Leave quiz?
          </h3>
          <p className="text-gray-600 mb-6">
            Your progress won&apos;t be saved. Are you sure you want to exit?
          </p>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowExitModal(false)}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-xl transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={onExit}
              className="flex-1 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors duration-200"
            >
              Exit Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowExitModal(true)}
                className="text-gray-600 hover:text-gray-900 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg p-2"
                aria-label="Exit quiz"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
                <p className="text-sm text-gray-600">{subtitle}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span className="font-mono">{formatTime(timeElapsed)}</span>
              </div>
              <button
                onClick={toggleFlag}
                className={`p-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
                  flaggedQuestions.has(currentQuestionIndex)
                    ? "bg-orange-100 text-orange-600"
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                }`}
                aria-label={
                  flaggedQuestions.has(currentQuestionIndex)
                    ? "Unflag question"
                    : "Flag question"
                }
              >
                <Flag className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Progress */}
          <QuizProgress
            current={currentQuestionIndex + 1}
            total={questions.length}
            label={`Question ${currentQuestionIndex + 1} of ${
              questions.length
            }`}
          />
        </div>
      </div>

      {/* Question Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          {/* Question */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 leading-relaxed">
              {currentQuestion.question}
            </h2>
          </div>

          <div className="border-t border-gray-100 my-6" />

          {/* Options */}
          <div
            className="space-y-3"
            role="radiogroup"
            aria-label="Answer options"
            aria-describedby={validationError ? "validation-error" : undefined}
          >
            {currentQuestion.options.map((option, index) => (
              <OptionRow
                key={index}
                letter={String.fromCharCode(65 + index)}
                text={option}
                isSelected={selectedAnswer === index}
                isCorrect={
                  showFeedback && index === currentQuestion.correctAnswer
                }
                isIncorrect={
                  showFeedback &&
                  selectedAnswer === index &&
                  index !== currentQuestion.correctAnswer
                }
                isDisabled={showFeedback}
                onClick={() => {
                  if (!showFeedback) {
                    setSelectedAnswer(index);
                    setValidationError("");
                  }
                }}
              />
            ))}
          </div>

          {/* Validation Error */}
          {validationError && (
            <div
              id="validation-error"
              className="mt-4 flex items-center space-x-2 text-sm text-red-600"
              role="alert"
              aria-live="polite"
            >
              <XCircle className="h-4 w-4" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Feedback */}
          {showFeedback && (
            <div
              className={`mt-6 p-4 rounded-xl ${
                selectedAnswer === currentQuestion.correctAnswer
                  ? "bg-green-50 border border-green-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <div className="flex items-start space-x-3">
                {selectedAnswer === currentQuestion.correctAnswer ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p
                    className={`font-medium ${
                      selectedAnswer === currentQuestion.correctAnswer
                        ? "text-green-900"
                        : "text-red-900"
                    }`}
                  >
                    {selectedAnswer === currentQuestion.correctAnswer
                      ? "Nice! That's correct."
                      : `Close — correct answer is ${String.fromCharCode(
                          65 + currentQuestion.correctAnswer
                        )}.`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={handleSkip}
            disabled={showFeedback}
            className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg px-4 py-2"
          >
            Skip
          </button>

          <button
            onClick={handleNext}
            disabled={showFeedback}
            className={`inline-flex items-center px-8 py-3 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
              selectedAnswer === null || showFeedback
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}
          >
            {isLastQuestion ? "Finish" : "Next"}
            {!isLastQuestion && <ArrowRight className="h-4 w-4 ml-2" />}
          </button>
        </div>
      </div>

      {/* Mobile Sticky Footer */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="flex space-x-3">
          <button
            onClick={handleSkip}
            disabled={showFeedback}
            className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-xl transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Skip
          </button>
          <button
            onClick={handleNext}
            disabled={showFeedback}
            className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
              selectedAnswer === null || showFeedback
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}
          >
            {isLastQuestion ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
