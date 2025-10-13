"use client";

import { RotateCw } from "lucide-react";

export function FlashcardCanvas({ term, definition, isFlipped, onFlip }) {
  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Card */}
      <div
        className="w-full max-w-2xl min-h-80 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-8 flex items-center justify-center cursor-pointer transition-all duration-300 hover:shadow-lg"
        onClick={onFlip}
        role="button"
        aria-label={
          isFlipped ? "Show front of flashcard" : "Show back of flashcard"
        }
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onFlip();
          }
        }}
      >
        <div className="bg-white rounded-xl shadow-md p-8 w/full max-w-lg min-h-64 flex flex-col justify-center">
          {!isFlipped ? (
            <div className="text-center space-y-4">
              <div className="text-xs text-gray-500 uppercase tracking-widest font-medium">
                Front
              </div>
              <div className="text-2xl md:text-3xl font-semibold text-gray-900 leading-relaxed">
                {term}
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="text-xs text-gray-500 uppercase tracking-widest font-medium">
                Back
              </div>
              <div className="text-lg md:text-xl text-gray-700 leading-relaxed">
                {definition}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Flip Button */}
      {!isFlipped && (
        <button
          onClick={onFlip}
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg px-4 py-2"
        >
          <RotateCw className="h-4 w-4" />
          <span className="font-medium">Flip Card</span>
        </button>
      )}

      {/* Helper Text */}
      <p className="text-sm text-gray-500 text-center">
        {!isFlipped
          ? "Tap Flip when you're ready."
          : "Log how you felt about this one."}
      </p>
    </div>
  );
}
