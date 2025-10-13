"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { QuizProgress } from "./QuizProgress";
import { FlashcardCanvas } from "./FlashcardCanvas";
import { QuizResults } from "./QuizResults";

export function FlashcardPlayer({ title, subtitle, flashcards, onExit }) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState(new Set());
  const [needPracticeCards, setNeedPracticeCards] = useState(new Set());
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [showExitModal, setShowExitModal] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  const currentCard = flashcards[currentCardIndex];
  const isLastCard = currentCardIndex === flashcards.length - 1;

  // timer: stop when sessionCompleted is true
  const intervalRef = useRef(null);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!sessionCompleted) {
      intervalRef.current = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [sessionCompleted]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (sessionCompleted) return;

      // Space/Enter to flip
      if ((e.key === " " || e.key === "Enter") && !showExitModal) {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }

      // Arrow keys to navigate (only when flipped)
      if (isFlipped) {
        if (e.key === "ArrowRight") handleKnowIt();
        else if (e.key === "ArrowLeft") handleNeedPractice();
      }

      // Escape for exit
      if (e.key === "Escape") setShowExitModal(true);
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isFlipped, currentCardIndex, sessionCompleted, showExitModal]);

  const handleFlip = () => setIsFlipped((prev) => !prev);

  const moveToNextCard = () => {
    if (isLastCard) setSessionCompleted(true);
    else {
      setCurrentCardIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  };

  const handleKnowIt = () => {
    const newKnown = new Set(knownCards);
    newKnown.add(currentCardIndex);
    setKnownCards(newKnown);

    const newNeed = new Set(needPracticeCards);
    newNeed.delete(currentCardIndex);
    setNeedPracticeCards(newNeed);

    moveToNextCard();
  };

  const handleNeedPractice = () => {
    const newNeed = new Set(needPracticeCards);
    newNeed.add(currentCardIndex);
    setNeedPracticeCards(newNeed);

    const newKnown = new Set(knownCards);
    newKnown.delete(currentCardIndex);
    setKnownCards(newKnown);

    moveToNextCard();
  };

  const handleSkip = () => moveToNextCard();

  const handleRetry = () => {
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setKnownCards(new Set());
    setNeedPracticeCards(new Set());
    setTimeElapsed(0);
    setSessionCompleted(false);
  };

  if (sessionCompleted) {
    return (
      <QuizResults
        mode="flashcards"
        score={knownCards.size}
        total={flashcards.length}
        totalAnswered={knownCards.size + needPracticeCards.size}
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
            Leave flashcard session?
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
              Exit Session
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
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowExitModal(true)}
                className="text-gray-600 hover:text-gray-900 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg p-2"
                aria-label="Exit session"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
                <p className="text-sm text-gray-600">{subtitle}</p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <QuizProgress
            current={currentCardIndex + 1}
            total={flashcards.length}
            label={`Card ${currentCardIndex + 1} of ${flashcards.length}`}
          />
        </div>
      </div>

      {/* Flashcard Content */}
      <div className="max-w-5xl mx-auto px-4 py-12">
        <FlashcardCanvas
          term={currentCard.term}
          definition={currentCard.definition}
          isFlipped={isFlipped}
          onFlip={handleFlip}
        />

        {/* Actions */}
        {isFlipped && (
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
            <button
              onClick={handleNeedPractice}
              className="w-full sm:w-auto px-8 py-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              Need practice
            </button>
            <button
              onClick={handleKnowIt}
              className="w-full sm:w-auto px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              I knew this
            </button>
          </div>
        )}

        {/* Skip - Always visible */}
        <div className="mt-6 text-center">
          <button
            onClick={handleSkip}
            className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg px-4 py-2"
          >
            Skip
          </button>
        </div>

        {/* Progress Stats */}
        <div className="mt-12 flex justify-center space-x-8 text-sm">
          <div className="flex items-center space-x-2 text-green-600">
            <CheckCircle2 className="h-4 w-4" />
            <span className="font-medium">{knownCards.size} known</span>
          </div>
          <div className="w-px h-4 bg-gray-300" />
          <div className="flex items-center space-x-2 text-orange-600">
            <span className="font-medium">
              {needPracticeCards.size} to practice
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Footer - Only when flipped */}
      {isFlipped && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg safe-area-inset-bottom">
          <div className="flex space-x-3">
            <button
              onClick={handleNeedPractice}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-xl transition-colors duration-200"
            >
              Need practice
            </button>
            <button
              onClick={handleKnowIt}
              className="flex-1 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors duration-200"
            >
              I knew this
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
