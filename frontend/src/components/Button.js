import React from "react";

export default function Button({ children, onClick, variant = "primary" }) {
  const base = "px-6 py-3 rounded-xl font-semibold transition-all duration-200";
  const styles = {
    primary: "bg-orange-500/80 text-white hover:bg-orange-600/80",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
  };

  return (
    <button onClick={onClick} className={`${base} ${styles[variant]}`}>
      {children}
    </button>
  );
}
