import React from "react";

export function Card({ children, className = "" }) {
  return (
    <div
      className={`group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-none shadow-lg rounded-2xl bg-white ${className}`}
    >
      {children}
    </div>
  );
}

export function CardContent({ children, className = "" }) {
  return <div className={`p-8 text-center ${className}`}>{children}</div>;
}
