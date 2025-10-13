"use client";

import { CheckCircle2, XCircle } from "lucide-react";

export function OptionRow({
  letter,
  text,
  isSelected,
  isCorrect,
  isIncorrect,
  isDisabled,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`
        w-full flex items-center space-x-4 p-4 rounded-lg border-2 text-left transition-all duration-200
        ${isCorrect ? "border-green-500 bg-green-50" : ""}
        ${isIncorrect ? "border-red-400 bg-red-50" : ""}
        ${
          !isCorrect && !isIncorrect && isSelected
            ? "border-orange-500 bg-orange-50"
            : ""
        }
        ${
          !isCorrect && !isIncorrect && !isSelected
            ? "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
            : ""
        }
        ${isDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
        focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2
      `}
      role="radio"
      aria-checked={!!isSelected}
    >
      <div
        className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm
          ${isCorrect ? "bg-green-500 text-white" : ""}
          ${isIncorrect ? "bg-red-400 text-white" : ""}
          ${
            !isCorrect && !isIncorrect && isSelected
              ? "bg-orange-500 text-white"
              : ""
          }
          ${
            !isCorrect && !isIncorrect && !isSelected
              ? "bg-gray-100 text-gray-700 border border-gray-300"
              : ""
          }
        `}
      >
        {letter}
      </div>
      <span className="flex-1 text-gray-900">{text}</span>
      {isCorrect && (
        <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
      )}
      {isIncorrect && (
        <XCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
      )}
    </button>
  );
}
