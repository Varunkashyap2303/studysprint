"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const saved =
      typeof window !== "undefined" &&
      localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(!!saved);
    setLoading(false);
  }, []);

  const login = async (password) => {
    if (password === process.env.NEXT_PUBLIC_LOGIN_PASSWORD) {
      localStorage.setItem("isLoggedIn", "true");
      setIsLoggedIn(true);
      return { ok: true };
    }
    return { ok: false, error: "Invalid password" };
  };

  const logout = () => {
    localStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
