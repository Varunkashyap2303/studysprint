"use client";

import {
  Trophy,
  Clock,
  Target,
  RotateCcw,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import { useEffect } from "react";
import {
  addStudyMinutes,
  recordQuizResult,
  addFlashcards,
  incrementQuizzes,
} from "@/lib/LearningHub/dashboardStorage";

export function QuizResults({
  mode, // 'mcq' | 'flashcards'
  score,
  total,
  totalAnswered,
  timeElapsed,
  onRetryIncorrect,
  onRetryAll,
  onExit,
}) {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const avgTimePerQuestion =
    totalAnswered > 0 ? Math.round(timeElapsed / totalAnswered) : 0;

  const getPerformanceMessage = () => {
    if (percentage >= 90)
      return { text: "Excellent work!", emoji: "🎉", color: "text-green-600" };
    if (percentage >= 75)
      return { text: "Great job!", emoji: "🌟", color: "text-blue-600" };
    if (percentage >= 60)
      return { text: "Good effort!", emoji: "👍", color: "text-orange-600" };
    return { text: "Keep practicing!", emoji: "💪", color: "text-gray-600" };
  };

  const performance = getPerformanceMessage();

  // persist result into dashboard storage on mount (run once)
  useEffect(() => {
    try {
      // 1) time -> minutes (ceil, at least 1 min if any time has passed)
      const minutes = Math.max(0, Math.ceil((timeElapsed || 0) / 60));
      if (minutes > 0) addStudyMinutes(minutes);

      if (mode === "mcq") {
        // 2) MCQ: average, weekly count, completed questions
        const scorePct =
          total > 0 ? Math.round(((score || 0) / total) * 100) : 0;
        const done = Number(totalAnswered) || 0;

        recordQuizResult({
          scorePct,
          questionsCompleted: done,
        });
      } else if (mode === "flashcards") {
        // 3) Flashcards: add cards, and count this as a quiz this week
        const cards = Number(totalAnswered) || 0;
        if (cards > 0) addFlashcards(cards);
        incrementQuizzes(1);
      }
    } catch (err) {
      // do not break the UI if storage fails
      console.error("Persisting dashboard stats failed:", err);
    }
    // empty deps -> only once when results page mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="h-[calc(100dvh-64px)] bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full max-h-[calc(100dvh-64px)] overflow-auto">
        {/* Main Results Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-orange-50 mb-6">
            <Trophy className="h-10 w-10 text-orange-500" />
          </div>

          {/* Score */}
          <div className="mb-6">
            <div className="text-6xl font-bold text-gray-900 mb-2">
              {mode === "mcq" ? `${score}/${total}` : score}
            </div>
            <div className="text-xl text-gray-600">
              {mode === "mcq" ? "Correct" : "Cards Mastered"}
            </div>
            {mode === "mcq" && (
              <div className="text-3xl font-semibold text-orange-500 mt-2">
                {percentage}%
              </div>
            )}
          </div>

          {/* Performance Message */}
          <div className="mb-8">
            <p className={`text-2xl font-semibold ${performance.color}`}>
              {performance.emoji} {performance.text}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-50 rounded-xl p-6">
              <div className="flex items-center justify-center mb-3">
                <Clock className="h-5 w-5 text-gray-600" />
              </div>
              <div className="text-2xl font-semibold text-gray-900 mb-1">
                {formatTime(timeElapsed)}
              </div>
              <div className="text-sm text-gray-600">Time spent</div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6">
              <div className="flex items-center justify-center mb-3">
                <Target className="h-5 w-5 text-gray-600" />
              </div>
              <div className="text-2xl font-semibold text-gray-900 mb-1">
                {avgTimePerQuestion}s
              </div>
              <div className="text-sm text-gray-600">
                {mode === "mcq" ? "Avg per question" : "Avg per card"}
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6">
              <div className="flex items-center justify-center mb-3">
                <CheckCircle2 className="h-5 w-5 text-gray-600" />
              </div>
              <div className="text-2xl font-semibold text-gray-900 mb-1">
                {totalAnswered}/{total}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>

          {/* Saved Indicator */}
          <div className="inline-flex items-center space-x-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg mb-8">
            <CheckCircle2 className="h-4 w-4" />
            <span className="text-sm font-medium">
              Achievement is saved to your dashboard ✓
            </span>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            {mode === "mcq" && score < total && (
              <button
                onClick={onRetryIncorrect}
                className="w-full px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              >
                <div className="flex items-center justify-center space-x-2">
                  <RotateCcw className="h-5 w-5" />
                  <span>Retry</span>
                </div>
              </button>
            )}

            {mode === "flashcards" && (
              <button
                onClick={onRetryAll}
                className="w-full px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              >
                <div className="flex items-center justify-center space-x-2">
                  <RotateCcw className="h-5 w-5" />
                  <span>Practice Again</span>
                </div>
              </button>
            )}

            {/* <button
              onClick={onRetryAll}
              className="w-full px-8 py-4 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              <div className="flex items-center justify-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>Review All</span>
              </div>
            </button> */}

            <button
              onClick={onExit}
              className="w-full px-8 py-4 text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-xl"
            >
              Review All
            </button>
          </div>
        </div>

        {/* Additional Insights */}
        {/* {mode === "mcq" && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              {percentage >= 80
                ? "You're ready for more challenging material!"
                : percentage >= 60
                ? "Review the incorrect answers to strengthen your understanding."
                : "Consider reviewing the material before trying again."}
            </p>
          </div>
        )}

        {mode === "flashcards" && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              {score === total
                ? "Perfect! You've mastered all these flashcards!"
                : `Keep practicing the ${
                    total - score
                  } cards you marked for review.`}
            </p>
          </div>
        )} */}
      </div>
    </div>
  );
}
